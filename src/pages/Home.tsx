import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  Leaf, Heart, Vote, Mail, BarChart3, LogIn, LogOut,
  User, Sparkles, ChevronRight, Music
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: overview } = trpc.admin.overview.useQuery();
  const { data: allMembers } = trpc.vote.list.useQuery();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "glass-nav shadow-sm" : "bg-transparent"}`}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <Leaf className="w-5 h-5" />
            <span>530 · 二十二年一刻</span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {user?.role === "admin" && (
                  <Button variant="ghost" size="sm" onClick={() => navigate("/admin")}
                    className="text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 text-xs">
                    <BarChart3 className="w-4 h-4 mr-1" />管理
                  </Button>
                )}
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="w-5 h-5 rounded-full" />
                  ) : (
                    <User className="w-4 h-4 text-emerald-600" />
                  )}
                  <span className="text-xs text-emerald-700 font-medium">{user?.name || "DFLS"}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={logout}
                  className="text-gray-500 hover:text-red-500 hover:bg-red-50 text-xs">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => window.location.href = "/login"}
                className="text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 text-xs">
                <LogIn className="w-4 h-4 mr-1" />DFLS登录
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-8 px-4">
        <div className="max-w-lg mx-auto">
          <div className="glass-card p-6 md:p-8 text-center animate-slide-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-300 text-amber-700 px-4 py-1.5 rounded-full text-xs font-bold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              二十二年一刻
            </div>

            {/* Leaf Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg animate-float">
                <Leaf className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-3xl font-black text-emerald-900 mb-1 tracking-wider">530 苏打绿日</h1>
            <p className="text-emerald-600 font-light text-base mb-4 tracking-widest">恋爱脑程度测试</p>

            <p className="text-xs text-emerald-500 tracking-[0.3em] font-bold mb-5">
              5 · 3 · 0 · SODAGREEN DAY
            </p>

            {/* Lyric Card */}
            <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 mb-5 border border-emerald-100 text-left">
              <div className="absolute top-2 left-3 text-5xl text-amber-200/50 font-serif leading-none">"</div>
              <div className="relative z-10 pl-4">
                <p className="text-emerald-800 text-sm leading-relaxed">
                  谁都没有权力能<span className="text-amber-600 font-bold">支配</span><br />
                  我一生一趟忠於自己的<span className="text-amber-600 font-bold">表演</span><br />
                  无论有多少清高的<span className="text-amber-600 font-bold">嘴</span>
                </p>
                <p className="text-xs text-emerald-400 mt-2 text-right">——《包围》· 苏打绿</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-emerald-600/70 mb-5 leading-relaxed">
              8道灵魂拷问 · 测测你的恋爱脑段位<br />
              Pick心选团员 · 投递530小纸条
            </p>

            {/* CTA Button */}
            <button onClick={() => navigate("/quiz")}
              className="w-full btn-primary-sg rounded-2xl py-3.5 text-base font-bold tracking-widest mb-3">
              开始测试
            </button>

            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-4 py-1.5 rounded-full text-xs font-bold">
              <Music className="w-3.5 h-3.5" />
              SODAGREEN FOREVER · 2004-2026
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="px-4 pb-6">
        <div className="max-w-lg mx-auto space-y-3">
          <button onClick={() => navigate("/quiz")}
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:shadow-lg transition-all hover:-translate-y-0.5 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <Heart className="w-6 h-6 text-pink-500" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900 text-sm">恋爱脑测试</h3>
              <p className="text-xs text-emerald-500 mt-0.5">8道灵魂拷问，测测你的苏打绿式恋爱段位</p>
            </div>
            <ChevronRight className="w-5 h-5 text-emerald-300 ml-auto" />
          </button>

          <button onClick={() => navigate("/vote")}
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:shadow-lg transition-all hover:-translate-y-0.5 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-yellow-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <Vote className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900 text-sm">心选团员投票</h3>
              <p className="text-xs text-emerald-500 mt-0.5">Pick你最爱的团员，实时查看人气排行</p>
            </div>
            <div className="ml-auto text-right">
              {overview && (
                <span className="text-xs font-bold text-amber-600">{overview.votesTotal}票</span>
              )}
              <ChevronRight className="w-5 h-5 text-emerald-300" />
            </div>
          </button>

          <button onClick={() => navigate("/notes")}
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:shadow-lg transition-all hover:-translate-y-0.5 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <Mail className="w-6 h-6 text-sky-500" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900 text-sm">530小纸条</h3>
              <p className="text-xs text-emerald-500 mt-0.5">
                {overview ? `${overview.notesLimit - overview.notesTotal}份剩余` : "500份限量"}，每人一句苏打绿歌词
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-emerald-300 ml-auto" />
          </button>
        </div>
      </section>

      {/* Stats Bar */}
      {overview && (
        <section className="px-4 pb-6">
          <div className="max-w-lg mx-auto glass-card p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-black text-amber-500">{overview.quizTotal}</div>
                <div className="text-xs text-emerald-500">人已测试</div>
              </div>
              <div>
                <div className="text-2xl font-black text-amber-500">{overview.votesTotal}</div>
                <div className="text-xs text-emerald-500">已投票</div>
              </div>
              <div>
                <div className="text-2xl font-black text-amber-500">{overview.notesTotal}</div>
                <div className="text-xs text-emerald-500">小纸条</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Full Member Showcase - horizontally scrollable */}
      {allMembers && allMembers.length > 0 && (
        <section className="pb-6">
          <div className="max-w-lg mx-auto px-4">
            <h3 className="text-center text-sm font-bold text-emerald-700 mb-3 tracking-widest">
              <span className="text-amber-500">&#10022;</span> 苏打绿 Sodagreen <span className="text-amber-500">&#10022;</span>
            </h3>
          </div>
          <div className="overflow-x-auto scrollbar-hide px-4">
            <div className="flex gap-3 w-max mx-auto">
              {allMembers.map((m: typeof allMembers[0]) => (
                <div key={m.id}
                  className="glass-card p-4 text-center hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1 flex-shrink-0 w-[155px]"
                  onClick={() => navigate("/vote")}>
                  <span className="text-3xl block mb-2">{m.emoji}</span>
                  <div className="text-sm font-bold text-emerald-900">{m.name}</div>
                  <div className="text-xs text-emerald-400 mb-2">{m.role}</div>
                  <div className="text-xs font-bold text-amber-500 bg-amber-50 rounded-full px-2 py-0.5 inline-block">
                    {m.votes} 票
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-center text-xs text-emerald-400 mt-2">&#8592; 左右滑动查看全部团员 &#8594;</p>
        </section>
      )}

      {/* Footer */}
      <footer className="text-center pb-8 pt-4">
        <p className="text-sm text-emerald-700 font-medium mb-1">
          全宇宙的朋友们大家好<br />
          我们是 <span className="text-emerald-500">💚</span> 苏打绿
        </p>
        <p className="text-xs text-emerald-400/60 mt-3">
          2004 - 2026 · 苏打绿出道二十二周年<br />
          DFLS自发纪念 · 与苏打绿官方无关
        </p>
      </footer>
    </div>
  );
}
