import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  ArrowLeft, BarChart3, Download, Users, Heart,
  Vote, Mail, Leaf, FileText, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function downloadJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadCSV(headers: string[], rows: (string | number | null)[][], filename: string) {
  const csv = [
    headers.join(","),
    ...rows.map((row) => row.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";

  // Redirect non-admin users
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, isAdmin, navigate]);

  const { data: report, isLoading: reportLoading } = trpc.admin.report.useQuery(
    undefined,
    { enabled: isAdmin, retry: false }
  );
  const { data: exportedNotes } = trpc.admin.exportNotes.useQuery(
    undefined,
    { enabled: isAdmin }
  );
  const { data: exportedQuiz } = trpc.admin.exportQuiz.useQuery(
    undefined,
    { enabled: isAdmin }
  );
  const { data: exportedVotes } = trpc.admin.exportVotes.useQuery(
    undefined,
    { enabled: isAdmin }
  );

  function exportNotesCSV() {
    if (!exportedNotes?.length) {
      toast.error("没有数据可导出");
      return;
    }
    downloadCSV(
      ["ID", "昵称", "内容", "歌词引用", "时间"],
      exportedNotes.map((n: typeof exportedNotes[0]) => [n.id, n.nickname || "匿名", n.content, n.lyricRef || "", new Date(n.createdAt).toLocaleString()]),
      `530小纸条_${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast.success("小纸条CSV已导出");
  }

  function exportNotesJSON() {
    if (!exportedNotes?.length) {
      toast.error("没有数据可导出");
      return;
    }
    downloadJSON(exportedNotes, `530小纸条_${new Date().toISOString().slice(0, 10)}.json`);
    toast.success("小纸条JSON已导出");
  }

  function exportQuizCSV() {
    if (!exportedQuiz?.length) {
      toast.error("没有数据可导出");
      return;
    }
    downloadCSV(
      ["ID", "用户名", "类型", "分数", "等级", "时间"],
      exportedQuiz.map((q: typeof exportedQuiz[0]) => [q.id, q.userName || "匿名", q.userType, q.score, q.level, new Date(q.createdAt).toLocaleString()]),
      `530测试结果_${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast.success("测试结果CSV已导出");
  }

  function exportVotesCSV() {
    if (!exportedVotes?.length) {
      toast.error("没有数据可导出");
      return;
    }
    downloadCSV(
      ["ID", "投票人", "团员", "时间"],
      exportedVotes.map((v: typeof exportedVotes[0]) => [v.id, v.voterName || "匿名", v.memberName, new Date(v.createdAt).toLocaleString()]),
      `530投票记录_${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast.success("投票记录CSV已导出");
  }

  function exportFullReport() {
    if (!report) {
      toast.error("报告数据未准备好");
      return;
    }
    downloadJSON(report, `530完整报告_${new Date().toISOString().slice(0, 10)}.json`);
    toast.success("完整报告JSON已导出");
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate("/")}
            className="w-9 h-9 rounded-full bg-white/60 flex items-center justify-center hover:bg-white transition-colors">
            <ArrowLeft className="w-5 h-5 text-emerald-700" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-amber-500" />
              530管理员后台
            </h1>
            <p className="text-xs text-emerald-500">苏打绿日数据报告 · 一键导出</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportFullReport} size="sm"
              className="bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700">
              <FileText className="w-4 h-4 mr-1" />导出完整报告
            </Button>
          </div>
        </div>

        {reportLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : report ? (
          <div className="space-y-5">
            {/* Overview Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass-card p-4 text-center">
                <Heart className="w-6 h-6 text-pink-500 mx-auto mb-2" />
                <div className="text-2xl font-black text-amber-500">{report.quiz.total}</div>
                <div className="text-xs text-emerald-500">测试人数</div>
              </div>
              <div className="glass-card p-4 text-center">
                <Vote className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                <div className="text-2xl font-black text-amber-500">{report.votes.totalVotes}</div>
                <div className="text-xs text-emerald-500">总投票数</div>
              </div>
              <div className="glass-card p-4 text-center">
                <Mail className="w-6 h-6 text-sky-500 mx-auto mb-2" />
                <div className="text-2xl font-black text-amber-500">{report.notes.total}</div>
                <div className="text-xs text-emerald-500">小纸条数</div>
              </div>
              <div className="glass-card p-4 text-center">
                <Users className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                <div className="text-2xl font-black text-amber-500">{report.users.total}</div>
                <div className="text-xs text-emerald-500">DFLS用户数</div>
              </div>
            </div>

            {/* Quiz Stats */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  恋爱脑测试统计
                </h2>
                <div className="flex gap-2">
                  <Button onClick={exportQuizCSV} size="sm" variant="outline"
                    className="text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                    <Download className="w-3 h-3 mr-1" />导出CSV
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-emerald-50/60 rounded-xl p-3 text-center">
                  <div className="text-2xl font-black text-emerald-600">{report.quiz.avgScore}</div>
                  <div className="text-xs text-emerald-500">平均分数</div>
                </div>
                <div className="bg-amber-50/60 rounded-xl p-3 text-center">
                  <div className="text-2xl font-black text-amber-600">
                    {report.quiz.total > 0 ? Object.keys(report.quiz.levelCounts).length : 0}
                  </div>
                  <div className="text-xs text-emerald-500">等级分布</div>
                </div>
              </div>
              {/* Level distribution */}
              {Object.entries(report.quiz.levelCounts).length > 0 && (
                <div className="space-y-2">
                  {Object.entries(report.quiz.levelCounts)
                    .sort(([, a], [, b]) => (b as number) - (a as number))
                    .map(([level, count]) => (
                      <div key={level} className="flex items-center gap-3">
                        <span className="text-xs text-emerald-700 w-24 truncate">{level}</span>
                        <div className="flex-1 h-4 bg-emerald-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-pink-400 to-amber-400 rounded-full"
                            style={{ width: `${(Number(count) / report.quiz.total) * 100}%` }} />
                        </div>
                        <span className="text-xs font-bold text-amber-600 w-10 text-right">{String(count)}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Vote Ranking */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                  <Vote className="w-5 h-5 text-amber-500" />
                  团员投票排行
                </h2>
                <Button onClick={exportVotesCSV} size="sm" variant="outline"
                  className="text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                  <Download className="w-3 h-3 mr-1" />导出CSV
                </Button>
              </div>
              {report.votes.members.map((m: typeof report.votes.members[0], i: number) => (
                <div key={m.id} className="flex items-center gap-3 py-2.5 border-b border-emerald-50 last:border-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    i < 3 ? "bg-amber-100 text-amber-600" : "bg-emerald-50 text-emerald-400"
                  }`}>
                    {i + 1}
                  </div>
                  <span className="text-lg">{m.emoji}</span>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-emerald-900">{m.name}</div>
                    <div className="text-xs text-emerald-400">{m.role}</div>
                  </div>
                  <div className="flex-1 h-3 bg-emerald-100 rounded-full overflow-hidden mx-2">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full"
                      style={{ width: `${(m.votes / Math.max(...report.votes.members.map((vm: typeof report.votes.members[0]) => vm.votes))) * 100}%` }} />
                  </div>
                  <span className="text-sm font-bold text-amber-600 w-12 text-right">{m.votes}票</span>
                </div>
              ))}
            </div>

            {/* Notes Export */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-sky-500" />
                  小纸条管理
                  <span className="text-xs font-normal text-emerald-400">({report.notes.total} 条)</span>
                </h2>
                <div className="flex gap-2">
                  <Button onClick={exportNotesCSV} size="sm" variant="outline"
                    className="text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                    <Download className="w-3 h-3 mr-1" />CSV
                  </Button>
                  <Button onClick={exportNotesJSON} size="sm" variant="outline"
                    className="text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                    <Download className="w-3 h-3 mr-1" />JSON
                  </Button>
                </div>
              </div>
              {/* Recent notes preview */}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {report.notes.details.slice(0, 20).map((note: typeof report.notes.details[0]) => (
                  <div key={note.id} className="bg-white/50 rounded-xl p-3">
                    <p className="text-sm text-emerald-800 leading-relaxed mb-1 line-clamp-2">{note.content}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-400">{note.nickname || "匿名"}</span>
                      {note.lyricRef && (
                        <span className="text-xs text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">{note.lyricRef}</span>
                      )}
                      <span className="text-xs text-emerald-300">{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Users */}
            <div className="glass-card p-5">
              <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-emerald-500" />
                DFLS用户
                <span className="text-xs font-normal text-emerald-400">({report.users.total} 人)</span>
              </h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-emerald-50/60 rounded-xl p-3 text-center">
                  <div className="text-xl font-black text-emerald-600">{report.users.dflsCount}</div>
                  <div className="text-xs text-emerald-500">普通用户</div>
                </div>
                <div className="bg-amber-50/60 rounded-xl p-3 text-center">
                  <div className="text-xl font-black text-amber-600">{report.users.adminCount}</div>
                  <div className="text-xs text-emerald-500">管理员</div>
                </div>
                <div className="bg-sky-50/60 rounded-xl p-3 text-center">
                  <div className="text-xl font-black text-sky-600">{report.users.total - report.users.dflsCount - report.users.adminCount}</div>
                  <div className="text-xs text-emerald-500">其他</div>
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {report.users.details.slice(0, 15).map((u: typeof report.users.details[0]) => (
                  <div key={u.id} className="flex items-center gap-3 py-2 border-b border-emerald-50 last:border-0">
                    {u.avatar ? (
                      <img src={u.avatar} alt="" className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                        <Users className="w-4 h-4 text-emerald-500" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-medium text-emerald-900">{u.name || "未命名"}</div>
                      <div className="text-xs text-emerald-400">{u.email || "-"}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      u.role === "admin" ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
                    }`}>
                      {u.role === "admin" ? "管理" : "DFLS"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card p-8 text-center">
            <Leaf className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
            <p className="text-emerald-600">暂无数据</p>
          </div>
        )}
      </div>
    </div>
  );
}
