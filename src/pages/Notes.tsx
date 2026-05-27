import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { ArrowLeft, Mail, Send, Music, Feather } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function NotesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const { data: countData } = trpc.notes.count.useQuery();
  const { data: notesList } = trpc.notes.list.useQuery({ limit: 20, offset: 0 });
  const submitNote = trpc.notes.submit.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success("小纸条投递成功！");
        setContent("");
        setNickname("");
        setLyricRef("");
        utils.notes.count.invalidate();
        utils.notes.list.invalidate();
      } else {
        toast.error(data.message || "投递失败");
      }
    },
  });

  const [nickname, setNickname] = useState(user?.name || "");
  const [content, setContent] = useState("");
  const [lyricRef, setLyricRef] = useState("");

  function handleSubmit() {
    if (!content.trim()) {
      toast.error("请写下你想说的话");
      return;
    }
    submitNote.mutate({
      userId: user?.id,
      nickname: nickname || undefined,
      content: content.trim(),
      lyricRef: lyricRef || undefined,
    });
  }

  const remaining = countData ? countData.limit - countData.count : 500;
  const progress = countData ? (countData.count / countData.limit) * 100 : 0;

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
              <Feather className="w-5 h-5 text-sky-500" />
              530小纸条
            </h1>
            <p className="text-xs text-emerald-500">
              已收集 <span className="font-bold text-amber-600">{countData?.count || 0}</span> / {countData?.limit || 500} 份小纸条
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="glass-card p-3 mb-4">
          <div className="flex items-center justify-between text-xs text-emerald-600 mb-1.5">
            <span>收集进度</span>
            <span className={remaining <= 50 ? "text-pink-500 font-bold" : ""}>
              还剩 {remaining} 份
            </span>
          </div>
          <div className="h-2.5 bg-emerald-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all"
              style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Form */}
        <div className="glass-card p-5 mb-5">
          <p className="text-sm text-emerald-600 mb-4">
            每人一句苏打绿歌词，写下你想对苏打绿说的话
          </p>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-emerald-500 mb-1 block">你的昵称（选填）</label>
              <Input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={user?.name || "匿名"}
                className="bg-white/70 border-emerald-200 focus:border-emerald-400 text-emerald-800 placeholder:text-emerald-300"
                maxLength={50}
              />
            </div>

            <div>
              <label className="text-xs text-emerald-500 mb-1 block">引用歌词（选填）</label>
              <div className="relative">
                <Music className="absolute left-3 top-2.5 w-4 h-4 text-emerald-400" />
                <Input
                  value={lyricRef}
                  onChange={(e) => setLyricRef(e.target.value)}
                  placeholder="例如：《小情歌》"
                  className="pl-9 bg-white/70 border-emerald-200 focus:border-emerald-400 text-emerald-800 placeholder:text-emerald-300"
                  maxLength={100}
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-emerald-500 mb-1 block">你想说的话</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="写下你想对苏打绿说的话...（建议附上你最爱的苏打绿歌词）"
                className="min-h-[100px] bg-white/70 border-emerald-200 focus:border-emerald-400 text-emerald-800 placeholder:text-emerald-300 resize-none"
                maxLength={1000}
              />
              <div className="text-right text-xs text-emerald-300 mt-1">{content.length}/1000</div>
            </div>

            <Button onClick={handleSubmit}
              disabled={submitNote.isPending || remaining <= 0}
              className="w-full bg-gradient-to-r from-sky-500 to-emerald-500 text-white hover:from-sky-600 hover:to-emerald-600 rounded-xl py-3 font-bold">
              <Send className="w-4 h-4 mr-1.5" />
              {submitNote.isPending ? "投递中..." : remaining <= 0 ? "已满500份" : "投递小纸条"}
            </Button>
          </div>
        </div>

        {/* Notes List */}
        {notesList && notesList.notes.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-emerald-700 tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4" /> 最新小纸条
            </h3>
            {notesList.notes.map((note: typeof notesList.notes[0]) => (
              <div key={note.id} className="glass-card p-4">
                <p className="text-sm text-emerald-800 leading-relaxed mb-2">{note.content}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-emerald-500">{note.nickname || "匿名"}</span>
                    {note.lyricRef && (
                      <span className="text-xs text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                        <Music className="w-3 h-3 inline mr-0.5" />
                        {note.lyricRef}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-emerald-300">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
