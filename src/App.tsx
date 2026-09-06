import React, { useState, useMemo } from 'react';

type SNSType = 'instagram' | 'reels' | 'x' | 'threads' | 'note';

interface SNSConfig {
  name: string;
  limit: number;
  splittable: boolean;
  countMethod: 'char' | 'x-style';
}

const SNS_CONFIGS: Record<SNSType, SNSConfig> = {
  instagram: { name: 'Instagram', limit: 2200, splittable: false, countMethod: 'char' },
  reels: { name: 'Instagram Reels', limit: 2200, splittable: false, countMethod: 'char' },
  x: { name: 'X (旧Twitter)', limit: 140, splittable: true, countMethod: 'x-style' },
  threads: { name: 'Threads', limit: 500, splittable: true, countMethod: 'char' },
  note: { name: 'note', limit: Infinity, splittable: false, countMethod: 'char' },
};

function countXLength(text: string): number {
  let count = 0;
  for (const char of text) {
    count += char.charCodeAt(0) <= 0x7f ? 0.5 : 1;
  }
  return Math.ceil(count);
}

function splitTextSmart(text: string, maxLen: number, countMethod: 'char' | 'x-style'): string[] {
  if (!text) return [];

  const getLen = (str: string) => (countMethod === 'x-style' ? countXLength(str) : str.length);
  if (getLen(text) <= maxLen) return [text];

  const estimatedPages = Math.ceil(getLen(text) / (maxLen - 6)) || 1;
  const suffixLen = ` (${estimatedPages}/${estimatedPages})`.length;
  const targetLimit = maxLen - suffixLen;

  const chunks: string[] = [];
  let remaining = text;

  while (getLen(remaining) > 0) {
    if (getLen(remaining) <= targetLimit) {
      chunks.push(remaining);
      break;
    }

    let sliceIndex = remaining.length;
    while (sliceIndex > 0 && getLen(remaining.slice(0, sliceIndex)) > targetLimit) {
      sliceIndex--;
    }

    const candidate = remaining.slice(0, sliceIndex);
    let breakPoint = candidate.lastIndexOf('\n');

    if (breakPoint === -1) {
      breakPoint = candidate.lastIndexOf('。');
    }
    if (breakPoint === -1 || breakPoint === 0) {
      breakPoint = sliceIndex;
    } else {
      breakPoint += 1;
    }

    chunks.push(remaining.slice(0, breakPoint));
    remaining = remaining.slice(breakPoint);
  }

  return chunks.map((chunk, i) => `${chunk} (${i + 1}/${chunks.length})`);
}

export default function App() {
  const [text, setText] = useState('');
  const [sns, setSns] = useState<SNSType>('instagram');

  const config = SNS_CONFIGS[sns];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      alert('.txt または .md ファイルを選択してください');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setText(event.target?.result as string || '');
    };
    reader.readAsText(file);
  };

  const metrics = useMemo(() => {
    const charCount = text.length;
    const xLength = countXLength(text);
    const hashtags = (text.match(/#[^\s#]+/g) || []).length;
    const readTimeMinutes = Math.max(1, Math.ceil(charCount / 500));

    return { charCount, xLength, hashtags, readTimeMinutes };
  }, [text]);

  const { blocks, isOverLimit } = useMemo(() => {
    if (!config.splittable) {
      const currentLen = config.countMethod === 'x-style' ? metrics.xLength : metrics.charCount;
      return {
        blocks: [text],
        isOverLimit: currentLen > config.limit,
      };
    }

    const splitted = splitTextSmart(text, config.limit, config.countMethod);
    return { blocks: splitted, isOverLimit: false };
  }, [text, config, metrics]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10">
      <header className="max-w-6xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Count My Chars Logo" className="w-10 h-10 object-contain" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Count My Chars</h1>
            <p className="text-sm text-slate-500">SNS準拠 文字数チェッカー & スレッド分割</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sns}
            onChange={(e) => setSns(e.target.value as SNSType)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-slate-400 focus:outline-none"
          >
            {Object.entries(SNS_CONFIGS).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.name}</option>
            ))}
          </select>

          <label className="cursor-pointer bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition">
            ファイル読込
            <input
              type="file"
              accept=".txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </header>

      <div className="max-w-6xl mx-auto mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="text-xs text-slate-400">文字数</div>
          <div className="text-lg font-semibold">{metrics.charCount}</div>
        </div>
        {sns === 'x' && (
          <div>
            <div className="text-xs text-slate-400">X換算（上限 140/枠）</div>
            <div className="text-lg font-semibold">{metrics.xLength}</div>
          </div>
        )}
        {(sns === 'instagram' || sns === 'reels') && (
          <div>
            <div className="text-xs text-slate-400">ハッシュタグ（上限30）</div>
            <div className={`text-lg font-semibold ${metrics.hashtags > 30 ? 'text-red-500' : ''}`}>
              {metrics.hashtags} / 30
            </div>
          </div>
        )}
        {sns === 'note' && (
          <div>
            <div className="text-xs text-slate-400">読了目安時間</div>
            <div className="text-lg font-semibold">約 {metrics.readTimeMinutes} 分</div>
          </div>
        )}
        <div>
          <div className="text-xs text-slate-400">制限超過</div>
          <div className={`text-lg font-semibold ${isOverLimit ? 'text-red-500' : 'text-emerald-600'}`}>
            {isOverLimit ? 'オーバー' : '枠内OK'}
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-2 text-slate-700">入力エリア</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ここに文章を貼り付けるか、直接入力してください..."
            className="w-full h-[520px] p-4 bg-white border border-slate-200 rounded-xl shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400 font-sans leading-relaxed"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-2 text-slate-700">
            {config.splittable ? `プレビュー（自動分割: ${blocks.length}枠）` : 'プレビュー（超過ハイライト）'}
          </label>

          <div className="w-full h-[520px] p-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-y-auto space-y-4">
            {blocks.length === 0 && (
              <p className="text-slate-400 text-sm">入力内容がここにリアルタイムで反映されます</p>
            )}

            {config.splittable &&
              blocks.map((block, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm relative">
                  <span className="absolute top-2 right-2 text-xs text-slate-400">#{idx + 1}</span>
                  <p className="whitespace-pre-wrap leading-relaxed text-slate-800 pr-6">{block}</p>
                </div>
              ))}

            {!config.splittable && (
              <div className="text-sm whitespace-pre-wrap leading-relaxed">
                {config.limit !== Infinity && text.length > config.limit ? (
                  <>
                    <span className="text-slate-800">{text.slice(0, config.limit)}</span>
                    <span className="bg-red-100 text-red-600 underline font-medium">
                      {text.slice(config.limit)}
                    </span>
                  </>
                ) : (
                  <span className="text-slate-800">{text}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
