import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Copy } from 'lucide-react';
import { SPSS_TOPICS } from '../data/seedData';
import {
  computeCronbachAlpha,
  computeDescriptiveStats,
  computeIndependentTTest,
  computePearsonCorrelation,
  parseMatrixRows,
  parseNumberList,
} from '../utils/psychStats';

type CalcMode = 'descriptives' | 'correlation' | 'ttest' | 'cronbach';

export const SpssLabPanel: React.FC = () => {
  const [selectedTopicId, setSelectedTopicId] = useState(SPSS_TOPICS[0].id);
  const [calcMode, setCalcMode] = useState<CalcMode>('descriptives');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [descInput, setDescInput] = useState('14, 18, 22, 19, 25, 16, 21, 20, 17, 23');
  const [corrX, setCorrX] = useState('12, 16, 18, 22, 24, 29, 31');
  const [corrY, setCorrY] = useState('21, 24, 27, 30, 32, 36, 39');
  const [tGroup1, setTGroup1] = useState('24, 26, 23, 28, 25, 27');
  const [tGroup2, setTGroup2] = useState('17, 19, 15, 20, 18, 16');
  const [alphaInput, setAlphaInput] = useState(
    '5 5 4 5 4\n4 4 4 5 4\n3 3 2 3 3\n2 2 1 2 2\n4 5 4 4 5\n1 2 1 2 1',
  );

  const selectedTopic = SPSS_TOPICS.find((t) => t.id === selectedTopicId) || SPSS_TOPICS[0];

  const descResult = useMemo(() => computeDescriptiveStats(parseNumberList(descInput)), [descInput]);
  const corrResult = useMemo(
    () => computePearsonCorrelation(parseNumberList(corrX), parseNumberList(corrY)),
    [corrX, corrY],
  );
  const tResult = useMemo(
    () => computeIndependentTTest(parseNumberList(tGroup1), parseNumberList(tGroup2)),
    [tGroup1, tGroup2],
  );
  const alphaResult = useMemo(() => computeCronbachAlpha(parseMatrixRows(alphaInput)), [alphaInput]);

  const handleCopySyntax = async (id: string, syntax: string) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(syntax);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-10">
      {/* Interactive Statistical Practice Lab */}
      <section className="rounded-2xl bg-[#F5F7F5] border border-[#123D2D]/12 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#123D2D]">
              <BarChart3 className="w-5 h-5" />
              <h2 className="font-display text-2xl font-semibold">
                Interactive SPSS Output Practice Calculator
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#252B27]/80">
              Test sample psychology scale data directly in your browser to verify SPSS calculations.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-lg border border-[#123D2D]/10">
            {(
              [
                ['descriptives', 'Descriptives'],
                ['correlation', 'Pearson r'],
                ['ttest', 't-Test'],
                ['cronbach', "Cronbach's α"],
              ] as [CalcMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCalcMode(key)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  calcMode === key
                    ? 'bg-[#123D2D] text-white'
                    : 'text-[#252B27] hover:bg-[#EAF2ED]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            {calcMode === 'descriptives' && (
              <div>
                <label htmlFor="spss-desc" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                  Scale Scores (comma or space separated)
                </label>
                <textarea
                  id="spss-desc"
                  rows={4}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                />
              </div>
            )}

            {calcMode === 'correlation' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="spss-x" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Variable X (e.g., Perceived Stress)
                  </label>
                  <input
                    id="spss-x"
                    type="text"
                    value={corrX}
                    onChange={(e) => setCorrX(e.target.value)}
                    className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                  />
                </div>
                <div>
                  <label htmlFor="spss-y" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Variable Y (e.g., Sleep Disruption)
                  </label>
                  <input
                    id="spss-y"
                    type="text"
                    value={corrY}
                    onChange={(e) => setCorrY(e.target.value)}
                    className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                  />
                </div>
              </div>
            )}

            {calcMode === 'ttest' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="spss-g1" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Group 1 Scores (e.g., Experimental)
                  </label>
                  <input
                    id="spss-g1"
                    type="text"
                    value={tGroup1}
                    onChange={(e) => setTGroup1(e.target.value)}
                    className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                  />
                </div>
                <div>
                  <label htmlFor="spss-g2" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Group 2 Scores (e.g., Control)
                  </label>
                  <input
                    id="spss-g2"
                    type="text"
                    value={tGroup2}
                    onChange={(e) => setTGroup2(e.target.value)}
                    className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                  />
                </div>
              </div>
            )}

            {calcMode === 'cronbach' && (
              <div>
                <label htmlFor="spss-alpha" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                  Item Response Matrix (one respondent per line, equal columns)
                </label>
                <textarea
                  id="spss-alpha"
                  rows={6}
                  value={alphaInput}
                  onChange={(e) => setAlphaInput(e.target.value)}
                  className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-4 py-2.5 font-mono text-sm text-[#252B27]"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-xl bg-white border border-[#123D2D]/12 p-5">
            <h3 className="text-xs font-semibold text-[#245B43] uppercase tracking-wider mb-4">
              Computed Output Summary
            </h3>

            {calcMode === 'descriptives' && (
              descResult ? (
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono tabular-nums text-sm">
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">N</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">{descResult.count}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">Mean (M)</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">{descResult.mean.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">Median</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">{descResult.median.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">Sample SD</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">{descResult.sdSample.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">Variance (s²)</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">{descResult.varianceSample.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-sans text-[#252B27]/65">Min – Max</dt>
                    <dd className="text-lg font-semibold text-[#123D2D]">
                      {descResult.min} – {descResult.max}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-[#252B27]/70">Enter at least 2 valid numeric scores.</p>
              )
            )}

            {calcMode === 'correlation' && (
              corrResult ? (
                <div className="space-y-4">
                  <dl className="grid grid-cols-3 gap-4 font-mono tabular-nums">
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Pairs (N)</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{corrResult.n}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Pearson r</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{corrResult.r.toFixed(3)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">R²</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{corrResult.rSquared.toFixed(3)}</dd>
                    </div>
                  </dl>
                  <p className="text-sm rounded-lg bg-[#EAF2ED] px-4 py-2.5 text-[#123D2D]">
                    Interpretation: <strong>{corrResult.strengthLabel}</strong>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#252B27]/70">
                  Enter at least 3 paired numeric values with non-zero variance.
                </p>
              )
            )}

            {calcMode === 'ttest' && (
              tResult ? (
                <div className="space-y-4">
                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono tabular-nums">
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">M1 / SD1</dt>
                      <dd className="text-sm font-semibold text-[#123D2D]">
                        {tResult.mean1.toFixed(2)} / {tResult.sd1.toFixed(2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">M2 / SD2</dt>
                      <dd className="text-sm font-semibold text-[#123D2D]">
                        {tResult.mean2.toFixed(2)} / {tResult.sd2.toFixed(2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">t (df={tResult.df})</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{tResult.tValue.toFixed(3)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Cohen’s d</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{tResult.cohensD.toFixed(2)}</dd>
                    </div>
                  </dl>
                  <p className="text-sm rounded-lg bg-[#EAF2ED] px-4 py-2.5 text-[#123D2D]">
                    Mean difference: <strong>{tResult.meanDiff.toFixed(2)}</strong> ·{' '}
                    <strong>{tResult.effectLabel}</strong>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#252B27]/70">
                  Enter at least 2 valid numeric values in each group.
                </p>
              )
            )}

            {calcMode === 'cronbach' && (
              alphaResult ? (
                <div className="space-y-4">
                  <dl className="grid grid-cols-3 gap-4 font-mono tabular-nums">
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Items</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{alphaResult.items}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Respondents</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{alphaResult.respondents}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-sans text-[#252B27]/65">Cronbach’s α</dt>
                      <dd className="text-lg font-semibold text-[#123D2D]">{alphaResult.alpha.toFixed(3)}</dd>
                    </div>
                  </dl>
                  <p className="text-sm rounded-lg bg-[#EAF2ED] px-4 py-2.5 text-[#123D2D]">
                    Reliability rating: <strong>{alphaResult.interpretation}</strong>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#252B27]/70">
                  Provide at least 3 rows with equal numbers of item columns (2+ items).
                </p>
              )
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Topics & Syntax Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2">
          {SPSS_TOPICS.map((topic) => {
            const active = topic.id === selectedTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#123D2D] text-white border-[#123D2D]'
                    : 'bg-white text-[#252B27] border-[#123D2D]/12 hover:bg-[#EAF2ED]/60'
                }`}
              >
                <p className={`text-[11px] font-medium ${active ? 'text-[#EAF2ED]' : 'text-[#245B43]'}`}>
                  {topic.group}
                </p>
                <p className="mt-1 text-sm font-semibold">{topic.title}</p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-8 rounded-xl border border-[#123D2D]/14 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#245B43]">{selectedTopic.group}</p>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#123D2D]">
              {selectedTopic.title}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              {selectedTopic.summary}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#123D2D] mb-2.5">Step-by-Step Procedure</h4>
            <ol className="space-y-2.5 text-sm text-[#252B27]/85">
              {selectedTopic.steps.map((s, idx) => (
                <li key={s} className="flex items-start gap-3">
                  <span className="font-mono text-xs bg-[#EAF2ED] text-[#123D2D] px-2 py-0.5 rounded tabular-nums shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl bg-[#EAF2ED]/65 p-5">
            <h4 className="text-sm font-semibold text-[#123D2D]">Output Interpretation Guide</h4>
            <p className="mt-1.5 text-sm text-[#252B27]/85 leading-relaxed">
              {selectedTopic.outputInterpretation}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-[#123D2D]">Sample SPSS Syntax</h4>
              <button
                type="button"
                onClick={() => handleCopySyntax(selectedTopic.id, selectedTopic.sampleSyntax)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#123D2D] hover:text-[#245B43] cursor-pointer"
              >
                {copiedId === selectedTopic.id ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Syntax
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-lg bg-[#123D2D] text-[#EAF2ED] p-4 font-mono text-xs overflow-x-auto leading-relaxed">
              {selectedTopic.sampleSyntax}
            </pre>
          </div>
        </article>
      </div>
    </div>
  );
};
