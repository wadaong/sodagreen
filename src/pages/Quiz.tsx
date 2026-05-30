import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Leaf, ArrowLeft, ChevronRight, RotateCcw, Home, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

// 所有歌词已核实来源：百度贴吧、5nd歌词网、百度百科等权威来源
const QUESTIONS = [
  {
    q: "当喜欢的人已读不回消息时，你会：",
    lyric: "《我好想你》\"开了灯眼前的模样，偌大的房，寂寞的床\"",
    options: [
      { text: "像《我好想你》一样，守着偌大的房和寂寞的床等回复", score: 95 },
      { text: "循环《我好想你》一百遍，边听边等，我好想你却不露痕迹", score: 80 },
      { text: "打开苏打绿演唱会视频转移注意力，我还装作无所谓", score: 50 },
      { text: "《再遇见》的态度：当初的微笑眼泪，喜怒哀乐都已抛在昨天", score: 20 },
    ],
  },
  {
    q: "暗恋一个人三年，对方不知道你的存在，你会：",
    lyric: "《小情歌》\"你知道就算大雨让这座城市颠倒，我会给你怀抱\"",
    options: [
      { text: "这就是《小情歌》啊！就算大雨倾倒，我也会给你怀抱", score: 90 },
      { text: "写一首歌送TA，像青峰一样用音乐说爱", score: 85 },
      { text: "找个朋友旁敲侧击，至少让TA知道有人在乎", score: 55 },
      { text: "《你在烦恼什么》——没有不会好的伤，你在烦恼什么呢", score: 25 },
    ],
  },
  {
    q: "恋人想看你的手机，你会：",
    lyric: "《无与伦比的美丽》\"你知道当你需要个夏天，我会拼了命努力\"",
    options: [
      { text: "直接递过去，《无与伦比的美丽》就是要全部交给对方", score: 88 },
      { text: "先告诉TA：\"里面全是苏打绿歌词，你确定要看？\"", score: 70 },
      { text: "解释这是隐私，但可以一起看苏打绿演唱会 instead", score: 45 },
      { text: "《燕窝》里的态度：不曾为你端出台面，是我心血", score: 30 },
    ],
  },
  {
    q: "约会时对方迟到了一小时，你会：",
    lyric: "《你在烦恼什么》\"没有不会暗的光，你在烦恼什么呢\"",
    options: [
      { text: "刚好听了一小时苏打绿，没有不会好的伤", score: 92 },
      { text: "笑着唱《你在烦恼什么》：\"没有不会停下来的绝望\"", score: 75 },
      { text: "有点生气，但看到TA就原谅了", score: 50 },
      { text: "《再遇见》：时间过了几年，我想我们都忘了彼此的脸", score: 15 },
    ],
  },
  {
    q: "分手后在KTV点到前任的歌，你会：",
    lyric: "《我好想你》\"我好想你，好想你，却不露痕迹\"",
    options: [
      { text: "泪流满面唱完《我好想你》，我还闭着眼流泪", score: 98 },
      { text: "默默切到苏打绿的歌，我还装作无所谓", score: 78 },
      { text: "唱《再遇见》：谢谢再遇见，当初的疯狂像个笑点", score: 55 },
      { text: "直接跳过，《近未来》：夏日已老，我已熟悉黑夜", score: 22 },
    ],
  },
  {
    q: "你最喜欢的告白方式是：",
    lyric: "《无与伦比的美丽》\"天上风筝在天上飞，地上人儿在地上追\"",
    options: [
      { text: "写一首像《小情歌》那样的歌，全世界只有TA懂", score: 93 },
      { text: "带TA去听苏打绿演唱会，在《无与伦比的美丽》时告白", score: 88 },
      { text: "精心准备一份手写情书，附上一句最喜欢的歌词", score: 72 },
      { text: "直接说\"我喜欢你\"，简单真诚就是最好的告白", score: 48 },
    ],
  },
  {
    q: "如果恋爱像一首歌，你希望是：",
    lyric: "《日光》\"醒在梦境上，梦在清晨上，晨在川流上，流在船岛下\"",
    options: [
      { text: "《日光》——每一天醒来都像在梦里", score: 90 },
      { text: "《小情歌》——你知道就算大雨让这座城市颠倒，我会给你怀抱", score: 85 },
      { text: "《十年一刻》——可能茫然不解，可能患得患失", score: 65 },
      { text: "《飞鱼》——开花不结果又有什么，是鱼就一定要游泳", score: 35 },
    ],
  },
  {
    q: "你觉得自己在恋爱中最像苏打绿的哪首歌？",
    lyric: "《相信》\"我会永远相信，最后一片落叶\"",
    options: [
      { text: "《相信》——不管经历什么，我会永远相信", score: 96 },
      { text: "《无与伦比的美丽》——你知道当你需要个夏天，我会拼了命努力", score: 82 },
      { text: "《控制狂》——控制狂，你到底想怎样，亲密关系就像蛋白和蛋黄", score: 58 },
      { text: "《近未来》——生命必须有裂缝，阳光才照得进来", score: 28 },
    ],
  },
];

const LEVELS = [
  { max: 30, name: "人间清醒", desc: "你的恋爱理智值爆表，苏打绿都唱不动你的心", color: "text-sky-600" },
  { max: 55, name: "佛系恋爱", desc: "随缘派，爱来不来，不来我继续听苏打绿", color: "text-emerald-600" },
  { max: 75, name: "浪漫主义者", desc: "心中有歌，眼中有光，是苏打绿教你的温柔", color: "text-amber-600" },
  { max: 90, name: "恋爱脑中期", desc: "听到苏打绿就想起TA，你已经是歌词里的主角了", color: "text-orange-500" },
  { max: 100, name: "恋爱脑晚期", desc: "你就是苏打绿歌词成精，每句都是你的爱情故事", color: "text-pink-600" },
];

export default function Quiz() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const submitQuiz = trpc.quiz.submit.useMutation();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ score: number; level: string } | null>(null);

  const q = QUESTIONS[step];
  const isDone = step >= QUESTIONS.length;

  function pick(idx: number) {
    const newAnswers = [...answers, idx];
    setAnswers(newAnswers);
    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      const totalScore = newAnswers.reduce((sum, ansIdx, qi) => {
        return sum + QUESTIONS[qi].options[ansIdx].score;
      }, 0);
      const avgScore = Math.round(totalScore / QUESTIONS.length);
      const level = LEVELS.find((l) => avgScore <= l.max) || LEVELS[LEVELS.length - 1];
      setResult({ score: avgScore, level: level.name });
      submitQuiz.mutate({
        userId: user?.id,
        userName: user?.name || undefined,
        userType: isAuthenticated ? "dfls" : "guest",
        score: avgScore,
        level: level.name,
        answers: newAnswers,
      });
    }
  }

  function restart() {
    setStep(0);
    setAnswers([]);
    setResult(null);
  }

  function goHome() {
    restart();
    navigate("/");
  }

  const levelInfo = result ? LEVELS.find((l) => l.max >= result.score) || LEVELS[LEVELS.length - 1] : null;

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => { if (isDone) { restart(); } navigate("/"); }}
            className="w-9 h-9 rounded-full bg-white/60 flex items-center justify-center hover:bg-white transition-colors">
            <ArrowLeft className="w-5 h-5 text-emerald-700" />
          </button>
          <div className="flex-1">
            {!isDone && (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-emerald-500 font-bold">QUESTION {step + 1} / {QUESTIONS.length}</span>
              </div>
            )}
            {!isDone && <Progress value={((step) / QUESTIONS.length) * 100} className="h-1.5" />}
          </div>
          {!isDone && (
            <Leaf className="w-5 h-5 text-emerald-400 animate-pulse" />
          )}
        </div>

        {/* Question */}
        {!isDone && (
          <div className="animate-fade-in">
            <div className="glass-card p-5 mb-4">
              <h2 className="text-lg font-bold text-emerald-900 mb-2 leading-snug">{step + 1}. {q.q}</h2>
              <p className="text-xs text-amber-600/80 italic">{q.lyric}</p>
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => pick(i)}
                  className="w-full glass-card p-4 flex items-start gap-3 text-left hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                  <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold flex-shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm text-emerald-800 leading-relaxed">{opt.text}</span>
                  <ChevronRight className="w-4 h-4 text-emerald-300 flex-shrink-0 self-center ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Result */}
        {isDone && result && levelInfo && (
          <div className="animate-slide-up">
            <div className="glass-card p-6 text-center mb-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-100 to-yellow-100 flex items-center justify-center mb-4">
                <Heart className={`w-10 h-10 ${levelInfo.color}`} />
              </div>

              <div className="text-5xl font-black text-amber-500 mb-1">{result.score}</div>
              <div className="text-xs text-emerald-500 mb-3">恋爱脑指数</div>

              <h2 className={`text-2xl font-black mb-2 ${levelInfo.color}`}>{result.level}</h2>
              <p className="text-sm text-emerald-600/80 mb-5">{levelInfo.desc}</p>

              {/* Score breakdown */}
              <div className="bg-emerald-50/60 rounded-xl p-4 text-left mb-4">
                <h3 className="text-xs font-bold text-emerald-700 mb-2 tracking-wider">答题分析</h3>
                {answers.map((ansIdx, qi) => (
                  <div key={qi} className="flex items-center justify-between py-1.5 border-b border-emerald-100 last:border-0">
                    <span className="text-xs text-emerald-600 truncate flex-1 mr-2">{qi + 1}. {QUESTIONS[qi].q.slice(0, 12)}...</span>
                    <span className={`text-xs font-bold ${QUESTIONS[qi].options[ansIdx].score >= 80 ? "text-pink-500" : QUESTIONS[qi].options[ansIdx].score >= 50 ? "text-amber-500" : "text-emerald-500"}`}>
                      {QUESTIONS[qi].options[ansIdx].score}分
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button onClick={restart} variant="outline"
                  className="flex-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                  <RotateCcw className="w-4 h-4 mr-1.5" />再测一次
                </Button>
                <Button onClick={goHome}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600">
                  <Home className="w-4 h-4 mr-1.5" />返回首页
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
