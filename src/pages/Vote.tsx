import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { ArrowLeft, Vote, Crown, Music, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function VotePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const { data: memberList } = trpc.vote.list.useQuery();
  const { data: voteStats } = trpc.vote.stats.useQuery();
  const voteMutation = trpc.vote.submit.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success("投票成功！");
        utils.vote.stats.invalidate();
        utils.vote.list.invalidate();
        setVoted(true);
      } else {
        toast.error(data.message || "投票失败");
      }
    },
  });

  const [selected, setSelected] = useState<number | null>(null);
  const [voted, setVoted] = useState(false);

  function submitVote() {
    if (!selected) return;
    const member = memberList?.find((m: typeof memberList[0]) => m.id === selected);
    if (!member) return;
    voteMutation.mutate({
      userId: user?.id,
      voterName: user?.name || undefined,
      memberId: member.id,
      memberName: member.name,
    });
  }

  const members = memberList || [];
  const maxVotes = Math.max(...members.map((m) => m.votes), 1);

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => navigate("/")}
            className="w-9 h-9 rounded-full bg-white/60 flex items-center justify-center hover:bg-white transition-colors">
            <ArrowLeft className="w-5 h-5 text-emerald-700" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-emerald-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              530心选团员投票
            </h1>
            <p className="text-xs text-emerald-500">点击选择你最爱的苏打绿团员 · 实时更新</p>
          </div>
        </div>

        {voted ? (
          <div className="glass-card p-6 text-center animate-slide-up">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-emerald-900 mb-2">投票成功！</h2>
            <p className="text-sm text-emerald-500 mb-5">感谢你的参与，快去叫朋友来投票吧</p>
            <Button onClick={() => navigate("/")}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
              <Music className="w-4 h-4 mr-1.5" />返回首页
            </Button>
          </div>
        ) : (
          <>
            {/* Members Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {members.map((m: typeof members[0], i: number) => (
                <button key={m.id}
                  onClick={() => setSelected(m.id)}
                  className={`glass-card p-4 text-center transition-all hover:-translate-y-1 hover:shadow-lg relative ${
                    selected === m.id ? "ring-2 ring-emerald-400 bg-emerald-50/80" : ""
                  }`}>
                  {i === 0 && (
                    <div className="absolute -top-2 -right-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      TOP
                    </div>
                  )}
                  <span className="text-3xl block mb-2">{m.emoji}</span>
                  <div className="font-bold text-emerald-900 text-sm">{m.name}</div>
                  <div className="text-xs text-emerald-400 mb-2">{m.role}</div>
                  <div className="flex items-center justify-center gap-1 text-xs font-bold text-amber-600">
                    <Vote className="w-3 h-3" />
                    {m.votes} 票
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 bg-emerald-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full transition-all"
                      style={{ width: `${(m.votes / maxVotes) * 100}%` }} />
                  </div>
                </button>
              ))}
            </div>

            {/* Submit */}
            {selected && (
              <div className="animate-slide-up">
                <button onClick={submitVote}
                  className="w-full btn-primary-sg rounded-2xl py-3.5 text-base font-bold tracking-widest">
                  投给 {members.find((m) => m.id === selected)?.name}
                </button>
                <p className="text-xs text-center text-emerald-400 mt-2">
                  {!isAuthenticated && "以访客身份投票 · DFLS登录后可保留投票记录"}
                </p>
              </div>
            )}
          </>
        )}

        {/* Stats */}
        {voteStats && (
          <div className="glass-card p-4 mt-4">
            <h3 className="text-xs font-bold text-emerald-700 mb-3 tracking-wider">实时排行</h3>
            {voteStats.members.map((m: typeof voteStats.members[0], i: number) => (
              <div key={m.id} className="flex items-center gap-3 py-2 border-b border-emerald-50 last:border-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  i < 3 ? "bg-amber-100 text-amber-600" : "bg-emerald-50 text-emerald-400"
                }`}>
                  {i + 1}
                </div>
                <span className="text-sm font-medium text-emerald-800 flex-1">{m.name}</span>
                <div className="flex-1 h-2 bg-emerald-100 rounded-full overflow-hidden mx-2">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full"
                    style={{ width: `${(m.votes / maxVotes) * 100}%` }} />
                </div>
                <span className="text-xs font-bold text-amber-600">{m.votes}</span>
              </div>
            ))}
            <p className="text-xs text-center text-emerald-400 mt-3">共 {voteStats.totalVotes} 票</p>
          </div>
        )}
      </div>
    </div>
  );
}
