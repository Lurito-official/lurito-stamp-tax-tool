import React, { useState } from 'react';
import { FileText, ChevronRight, RotateCcw, Check, AlertCircle, Info, Printer } from 'lucide-react';

export default function StampTaxTool() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    format: null,
    nature: null,
    continuity: null,
    periodType: null,
    hasAutoRenewal: null,
    monthlyFee: '',
    periodMonths: '',
    singleAmount: '',
    copies: 2,
  });

  const updateAnswer = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const reset = () => {
    setStep(0);
    setAnswers({
      format: null, nature: null, continuity: null,
      periodType: null, hasAutoRenewal: null,
      monthlyFee: '', periodMonths: '', singleAmount: '', copies: 2,
    });
  };

  const calcType2Tax = (amount) => {
    if (amount < 10000) return 0;
    if (amount <= 1000000) return 200;
    if (amount <= 2000000) return 400;
    if (amount <= 3000000) return 1000;
    if (amount <= 5000000) return 2000;
    if (amount <= 10000000) return 10000;
    if (amount <= 50000000) return 20000;
    if (amount <= 100000000) return 60000;
    if (amount <= 500000000) return 100000;
    if (amount <= 1000000000) return 200000;
    if (amount <= 5000000000) return 400000;
    return 600000;
  };

  const getResult = () => {
    const { format, nature, continuity, periodType, monthlyFee, periodMonths, singleAmount, copies } = answers;

    if (format === 'electronic') {
      return {
        required: false,
        reason: '電子契約書は印紙税の対象外',
        explanation: '印紙税は「紙の文書」に課税されるため、PDFやクラウド契約サービス等で締結する電子契約には印紙税がかかりません。',
        perCopy: 0, total: 0, docType: null,
      };
    }

    if (nature === 'junnini' && continuity === 'single') {
      return {
        required: false,
        reason: '準委任契約（単発）は印紙税の対象外',
        explanation: '成果物の完成を目的としない準委任契約で、かつ継続性のない単発契約は、印紙税法上の課税文書に該当しません。',
        perCopy: 0, total: 0, docType: null,
      };
    }

    if (continuity === 'single' && (nature === 'ukeoi' || nature === 'mixed')) {
      const amount = parseFloat(singleAmount) || 0;
      const perCopy = calcType2Tax(amount);
      return {
        required: perCopy > 0,
        reason: '第2号文書（請負に関する契約書）に該当',
        explanation: `契約金額${amount.toLocaleString()}円の単発請負契約として、第2号文書の税額区分が適用されます。`,
        perCopy, total: perCopy * copies, docType: '第2号文書', amount,
      };
    }

    if (continuity === 'continuous') {
      if (periodType === 'within3m' && answers.hasAutoRenewal === false && nature === 'junnini') {
        return {
          required: false,
          reason: '継続準委任（3ヶ月以内・更新なし）は印紙税の対象外',
          explanation: '契約期間が3ヶ月以内かつ更新の定めがなく、かつ準委任契約である場合、第7号文書の除外条件に該当し、印紙税はかかりません。',
          perCopy: 0, total: 0, docType: null,
        };
      }

      if (periodType === 'within3m' && answers.hasAutoRenewal === false) {
        const fee = parseFloat(monthlyFee) || 0;
        const months = parseFloat(periodMonths) || 0;
        const amount = fee * months;
        const perCopy = calcType2Tax(amount);
        return {
          required: perCopy > 0,
          reason: '第2号文書（請負に関する契約書）に該当',
          explanation: `月額${fee.toLocaleString()}円×${months}ヶ月＝${amount.toLocaleString()}円を契約金額として、第2号文書の税額区分が適用されます。3ヶ月以内かつ更新なしのため、第7号文書には該当しません。`,
          perCopy, total: perCopy * copies, docType: '第2号文書', amount,
        };
      }

      if (periodType === 'none') {
        return {
          required: true,
          reason: '第7号文書（継続的取引の基本となる契約書）に該当',
          explanation: '契約期間の定めがないため契約金額が計算できず、第7号文書として扱われます。印紙税額は一律4,000円です。',
          perCopy: 4000, total: 4000 * copies, docType: '第7号文書', amount: null,
        };
      }

      if ((nature === 'ukeoi' || nature === 'mixed') && periodType === 'long') {
        const fee = parseFloat(monthlyFee) || 0;
        const months = parseFloat(periodMonths) || 0;
        const amount = fee * months;
        const perCopy = calcType2Tax(amount);
        return {
          required: perCopy > 0,
          reason: '第2号文書（請負に関する契約書）に該当',
          explanation: `月額${fee.toLocaleString()}円×${months}ヶ月＝${amount.toLocaleString()}円を契約金額として、第2号文書の税額区分が適用されます。${answers.hasAutoRenewal ? '自動更新条項があっても、国税庁の見解により、初回の契約期間分のみを記載金額として扱います（更新後の期間は合算しません）。' : ''}第2号文書と第7号文書の両方に該当する場合、金額記載のある本件は第2号文書として処理されます。`,
          perCopy, total: perCopy * copies, docType: '第2号文書', amount,
        };
      }

      if (nature === 'junnini' && periodType === 'long') {
        return {
          required: true,
          reason: '第7号文書（継続的取引の基本となる契約書）に該当',
          explanation: '準委任契約で期間が3ヶ月を超える（または自動更新あり）継続取引のため、第7号文書として扱われます。印紙税額は一律4,000円です。',
          perCopy: 4000, total: 4000 * copies, docType: '第7号文書', amount: null,
        };
      }
    }

    return null;
  };

  const steps = [
    {
      key: 'format', title: '契約書の形式', question: 'どの形式で契約を締結しますか？',
      options: [
        { value: 'paper', label: '紙の契約書', desc: '書面に署名・捺印して原本を交換' },
        { value: 'electronic', label: '電子契約', desc: 'PDF・クラウドサインなど電子的に締結' },
      ],
      visible: () => true,
    },
    {
      key: 'nature', title: '業務の性質', question: '契約の主な目的は何ですか？',
      options: [
        { value: 'ukeoi', label: '請負（成果物あり）', desc: 'HP制作、デザイン、システム開発など、成果物の完成を目的とする' },
        { value: 'junnini', label: '準委任（成果物なし）', desc: 'コンサル、顧問契約など、業務遂行を目的とする' },
        { value: 'mixed', label: '混合', desc: '請負と準委任が両方含まれる（HP制作＋保守など）' },
      ],
      visible: (a) => a.format === 'paper',
    },
    {
      key: 'continuity', title: '契約の継続性', question: '取引の性質は？',
      options: [
        { value: 'single', label: '単発取引', desc: '1回限りの取引、または特定の成果物のみを対象' },
        { value: 'continuous', label: '継続取引', desc: '月額契約、年契約など、継続的に業務を行う' },
      ],
      visible: (a) => a.format === 'paper',
    },
    {
      key: 'singleAmount', title: '契約金額', question: '契約金額はいくらですか？',
      type: 'input', placeholder: '例: 300000', unit: '円',
      visible: (a) => a.format === 'paper' && a.continuity === 'single' && (a.nature === 'ukeoi' || a.nature === 'mixed'),
    },
    {
      key: 'periodType', title: '契約期間', question: '契約期間の定めは？',
      options: [
        { value: 'within3m', label: '3ヶ月以内', desc: '短期契約' },
        { value: 'long', label: '3ヶ月超', desc: '半年契約、1年契約など' },
        { value: 'none', label: '期間の定めなし', desc: '明確な終期を設けない' },
      ],
      visible: (a) => a.format === 'paper' && a.continuity === 'continuous',
    },
    {
      key: 'hasAutoRenewal', title: '自動更新の有無', question: '自動更新条項がありますか？',
      options: [
        { value: true, label: 'あり', desc: '「申出がなければ自動で延長」などの条項' },
        { value: false, label: 'なし', desc: '期間満了で終了、または個別に更新手続きが必要' },
      ],
      visible: (a) => a.format === 'paper' && a.continuity === 'continuous' && a.periodType !== 'none',
    },
    {
      key: 'monthlyFee', title: '月額報酬', question: '月額報酬はいくらですか？',
      type: 'input', placeholder: '例: 60000', unit: '円',
      visible: (a) => a.format === 'paper' && a.continuity === 'continuous' && a.periodType !== 'none' && (a.nature === 'ukeoi' || a.nature === 'mixed' || (a.nature === 'junnini' && a.periodType === 'within3m' && a.hasAutoRenewal === false)),
    },
    {
      key: 'periodMonths', title: '契約期間（月数）', question: '契約期間は何ヶ月ですか？',
      type: 'input', placeholder: '例: 12（1年の場合）', unit: 'ヶ月',
      hint: '自動更新がある場合も、初回期間のみを入力してください',
      visible: (a) => a.format === 'paper' && a.continuity === 'continuous' && a.periodType !== 'none' && (a.nature === 'ukeoi' || a.nature === 'mixed' || (a.nature === 'junnini' && a.periodType === 'within3m' && a.hasAutoRenewal === false)),
    },
    {
      key: 'copies', title: '契約書の通数', question: '何通作成して印紙を貼る予定ですか？',
      options: [
        { value: 2, label: '2通（通常）', desc: '甲乙それぞれが原本を1通ずつ保管' },
        { value: 1, label: '1通のみ', desc: '原本は1通、もう片方は写し・コピー' },
      ],
      visible: (a) => a.format === 'paper',
    },
  ];

  const visibleSteps = steps.filter(s => s.visible(answers));
  const currentStep = visibleSteps[step];
  const isComplete = step >= visibleSteps.length;
  const result = isComplete ? getResult() : null;

  const canProceed = () => {
    if (!currentStep) return false;
    if (currentStep.type === 'input') {
      const val = answers[currentStep.key];
      return val && parseFloat(val) > 0;
    }
    return answers[currentStep.key] !== null && answers[currentStep.key] !== undefined;
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900" style={{ fontFamily: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif' }}>
      <header className="border-b border-stone-200 bg-white sticky top-0 z-10 print:hidden">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-stone-900 text-stone-50 rounded flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">印紙税判定ツール</h1>
              <p className="text-xs text-stone-500">Lurito DX - Stamp Tax Calculator</p>
            </div>
          </div>
          {(step > 0 || isComplete) && (
            <button onClick={reset} className="flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 transition-colors px-3 py-1.5 rounded hover:bg-stone-100">
              <RotateCcw className="w-3.5 h-3.5" />最初から
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {!isComplete && (
          <div className="mb-8 print:hidden">
            <div className="flex justify-between items-center mb-2 text-xs text-stone-500">
              <span>Step {step + 1} / {visibleSteps.length}</span>
              <span>{Math.round(((step) / visibleSteps.length) * 100)}%</span>
            </div>
            <div className="h-1 bg-stone-200 rounded-full overflow-hidden">
              <div className="h-full bg-stone-900 transition-all duration-300" style={{ width: `${(step / visibleSteps.length) * 100}%` }} />
            </div>
          </div>
        )}

        {!isComplete && currentStep && (
          <div className="bg-white border border-stone-200 rounded-lg p-8 shadow-sm">
            <div className="mb-6">
              <div className="text-xs uppercase tracking-widest text-red-800 mb-2 font-medium">{currentStep.title}</div>
              <h2 className="text-2xl font-bold tracking-tight leading-tight">{currentStep.question}</h2>
              {currentStep.hint && (
                <div className="mt-3 flex items-start gap-2 text-sm text-stone-600 bg-stone-50 px-3 py-2 rounded">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{currentStep.hint}</span>
                </div>
              )}
            </div>

            {currentStep.options && (
              <div className="space-y-2">
                {currentStep.options.map((opt, i) => (
                  <button key={i} onClick={() => updateAnswer(currentStep.key, opt.value)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:border-stone-900 hover:bg-stone-50 ${answers[currentStep.key] === opt.value ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200'}`}>
                    <div className="font-semibold">{opt.label}</div>
                    <div className={`text-sm mt-1 ${answers[currentStep.key] === opt.value ? 'text-stone-300' : 'text-stone-500'}`}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            )}

            {currentStep.type === 'input' && (
              <div className="flex items-center gap-2">
                <input type="number" value={answers[currentStep.key]} onChange={(e) => updateAnswer(currentStep.key, e.target.value)}
                  placeholder={currentStep.placeholder}
                  className="flex-1 text-2xl px-4 py-3 border-2 border-stone-200 rounded-lg focus:border-stone-900 outline-none font-mono" />
                <span className="text-lg text-stone-500">{currentStep.unit}</span>
              </div>
            )}

            <div className="mt-8 flex justify-between items-center">
              {step > 0 ? (
                <button onClick={() => setStep(step - 1)} className="text-sm text-stone-600 hover:text-stone-900 transition-colors">← 戻る</button>
              ) : <div />}
              <button onClick={() => setStep(step + 1)} disabled={!canProceed()}
                className="flex items-center gap-1.5 bg-stone-900 text-white px-6 py-3 rounded-lg font-semibold disabled:bg-stone-300 disabled:cursor-not-allowed hover:bg-stone-800 transition-colors">
                {step === visibleSteps.length - 1 ? '判定する' : '次へ'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {isComplete && result && (
          <div className="space-y-6">
            <div className={`rounded-lg border-2 p-8 ${result.required ? 'border-red-900 bg-gradient-to-br from-red-50 to-stone-50' : 'border-emerald-700 bg-gradient-to-br from-emerald-50 to-stone-50'}`}>
              <div className="flex items-start gap-3 mb-4">
                {result.required ? <AlertCircle className="w-6 h-6 text-red-800 mt-1 flex-shrink-0" /> : <Check className="w-6 h-6 text-emerald-700 mt-1 flex-shrink-0" />}
                <div>
                  <div className="text-xs uppercase tracking-widest font-medium mb-1" style={{ color: result.required ? '#991b1b' : '#047857' }}>判定結果</div>
                  <h2 className="text-2xl font-bold tracking-tight">{result.required ? '印紙が必要です' : '印紙は不要です'}</h2>
                  <p className="text-sm text-stone-600 mt-2">{result.reason}</p>
                </div>
              </div>
              {result.required && (
                <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-stone-300">
                  <div><div className="text-xs text-stone-500 uppercase tracking-wider mb-1">文書種別</div><div className="text-lg font-bold">{result.docType}</div></div>
                  <div><div className="text-xs text-stone-500 uppercase tracking-wider mb-1">1通あたり</div><div className="text-lg font-bold font-mono">¥{result.perCopy.toLocaleString()}</div></div>
                  <div><div className="text-xs text-stone-500 uppercase tracking-wider mb-1">合計（{answers.copies}通）</div><div className="text-2xl font-bold font-mono text-red-900">¥{result.total.toLocaleString()}</div></div>
                </div>
              )}
            </div>

            <div className="bg-white border border-stone-200 rounded-lg p-6">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-3">判定の根拠</h3>
              <p className="text-sm text-stone-700 leading-relaxed">{result.explanation}</p>
              {result.amount !== null && result.amount !== undefined && (
                <div className="mt-4 pt-4 border-t border-stone-100 text-sm">
                  <div className="text-stone-500">記載金額</div>
                  <div className="font-mono font-bold text-lg">¥{result.amount.toLocaleString()}</div>
                </div>
              )}
            </div>

            {result.required && (
              <div className="bg-stone-900 text-stone-100 rounded-lg p-6">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4 text-stone-400">実務上の注意点</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex gap-2"><span className="text-red-400">●</span><span><strong className="text-white">負担者：</strong>印紙税法上、作成者が連帯して負担。実務では契約書作成側が用意するか、折半が一般的。</span></li>
                  <li className="flex gap-2"><span className="text-red-400">●</span><span><strong className="text-white">消印：</strong>印紙を貼ったら、印紙と契約書にまたがる位置に印鑑を押して消印する。</span></li>
                  <li className="flex gap-2"><span className="text-red-400">●</span><span><strong className="text-white">貼り忘れ：</strong>税務調査で指摘されると過怠税（本来額の3倍）が課される。</span></li>
                  <li className="flex gap-2"><span className="text-red-400">●</span><span><strong className="text-white">経費計上：</strong>印紙税は「租税公課」として全額経費計上可能。</span></li>
                </ul>
              </div>
            )}

            <div className="flex justify-end print:hidden">
              <button onClick={() => window.print()} className="flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 transition-colors px-4 py-2 rounded hover:bg-stone-100">
                <Printer className="w-4 h-4" />印刷・PDF保存
              </button>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded-lg p-6 text-sm">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3">入力条件の確認</h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
                <dt className="text-stone-500">契約形式</dt>
                <dd className="text-stone-900">{answers.format === 'paper' ? '紙' : '電子'}</dd>
                {answers.nature && (<><dt className="text-stone-500">業務性質</dt><dd className="text-stone-900">{answers.nature === 'ukeoi' ? '請負' : answers.nature === 'junnini' ? '準委任' : '混合'}</dd></>)}
                {answers.continuity && (<><dt className="text-stone-500">継続性</dt><dd className="text-stone-900">{answers.continuity === 'single' ? '単発' : '継続'}</dd></>)}
                {answers.periodType && (<><dt className="text-stone-500">契約期間</dt><dd className="text-stone-900">{answers.periodType === 'within3m' ? '3ヶ月以内' : answers.periodType === 'long' ? '3ヶ月超' : '定めなし'}</dd></>)}
                {answers.hasAutoRenewal !== null && (<><dt className="text-stone-500">自動更新</dt><dd className="text-stone-900">{answers.hasAutoRenewal ? 'あり' : 'なし'}</dd></>)}
                {answers.monthlyFee && (<><dt className="text-stone-500">月額報酬</dt><dd className="text-stone-900 font-mono">¥{parseFloat(answers.monthlyFee).toLocaleString()}</dd></>)}
                {answers.periodMonths && (<><dt className="text-stone-500">契約月数</dt><dd className="text-stone-900 font-mono">{answers.periodMonths}ヶ月</dd></>)}
                {answers.singleAmount && (<><dt className="text-stone-500">契約金額</dt><dd className="text-stone-900 font-mono">¥{parseFloat(answers.singleAmount).toLocaleString()}</dd></>)}
                <dt className="text-stone-500">契約書通数</dt>
                <dd className="text-stone-900">{answers.copies}通</dd>
              </dl>
            </div>
          </div>
        )}

        <footer className="mt-16 text-center text-xs text-stone-400 print:hidden">
          <p>本ツールは実務判断の参考情報です。重要な契約については税理士等の専門家にご相談ください。</p>
          <p className="mt-1">© Lurito DX Tools</p>
        </footer>
      </main>
    </div>
  );
}
