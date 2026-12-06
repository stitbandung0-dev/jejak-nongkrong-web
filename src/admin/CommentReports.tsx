import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Report = {
  id: number;
  comment_id: number;
  reason: string;
  status: "pending" | "reviewed" | "ignored";
  created_at: string;
};

type Comment = {
  id: number;
  article_id: string;
  parent_id: number | null;
  name: string;
  content: string;
};
type ReportCount = Record<number, number>;

function CommentReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [comments, setComments] = useState<Record<number, Comment>>({});
  const [articleTitles, setArticleTitles] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [reportCounts, setReportCounts] = useState<ReportCount>({});

  async function fetchReports() {
    setLoading(true);

    const { data, error } = await supabase
      .from("article_comment_reports")
      .select("id, comment_id, reason, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil laporan:", error);
      alert("Gagal mengambil laporan komentar.");
      setLoading(false);
      return;
    }

    const reportData = (data || []) as Report[];
    setReports(reportData);
    const counts: ReportCount = {};

    reportData.forEach((report) => {
      counts[report.comment_id] = (counts[report.comment_id] || 0) + 1;
    });

    setReportCounts(counts);

    const commentIds = [...new Set(reportData.map((item) => item.comment_id))];

    if (commentIds.length > 0) {
      const { data: commentData } = await supabase
        .from("article_comments")
        .select("id, article_id, parent_id, name, content")
        .in("id", commentIds);

      const commentMap: Record<number, Comment> = {};
      const articleIds = new Set<string>();

      ((commentData || []) as Comment[]).forEach((comment) => {
        commentMap[comment.id] = comment;
        articleIds.add(comment.article_id);
      });

      setComments(commentMap);

      if (articleIds.size > 0) {
        const { data: articles } = await supabase
          .from("articles")
          .select("id, title")
          .in("id", [...articleIds]);

        const titleMap: Record<string, string> = {};

        (articles || []).forEach((article) => {
          titleMap[article.id] = article.title;
        });

        setArticleTitles(titleMap);
      }
    } else {
      setComments({});
      setArticleTitles({});
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchReports();
  }, []);

  async function updateReportStatus(
    reportId: number,
    status: "reviewed" | "ignored",
  ) {
    const { error } = await supabase
      .from("article_comment_reports")
      .update({ status })
      .eq("id", reportId);

    if (error) {
      console.error(error);
      alert("Status laporan gagal diperbarui.");
      return;
    }

    setReports((current) =>
      current.map((report) =>
        report.id === reportId ? { ...report, status } : report,
      ),
    );
  }

  async function deleteReportedComment(report: Report) {
    const comment = comments[report.comment_id];

    if (!comment) {
      alert("Komentar sudah tidak ditemukan.");
      return;
    }

    if (
      !window.confirm(
        "Hapus komentar yang dilaporkan ini? Jika komentar utama dihapus, balasannya juga akan terhapus.",
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("article_comments")
      .delete()
      .eq("id", comment.id);

    if (error) {
      console.error(error);
      alert("Komentar gagal dihapus.");
      return;
    }

    await fetchReports();
  }

  function statusLabel(status: Report["status"]) {
    if (status === "pending") return "Menunggu";
    if (status === "reviewed") return "Sudah ditinjau";
    return "Diabaikan";
  }
  const filteredReports =
    statusFilter === "all"
      ? reports
      : reports.filter((report) => report.status === statusFilter);
  return (
    <section className="admin-comment-reports">
      <div className="admin-comment-reports-heading">
        <div>
          <h2>Laporan Komentar</h2>
          <p>Periksa laporan dari pembaca dan tindak lanjuti.</p>
        </div>

        <button type="button" onClick={fetchReports}>
          Muat Ulang
        </button>
      </div>
      <div className="admin-comment-report-filters">
        <button
          type="button"
          className={statusFilter === "all" ? "active" : ""}
          onClick={() => setStatusFilter("all")}
        >
          Semua
        </button>

        <button
          type="button"
          className={statusFilter === "pending" ? "active" : ""}
          onClick={() => setStatusFilter("pending")}
        >
          Menunggu
        </button>

        <button
          type="button"
          className={statusFilter === "reviewed" ? "active" : ""}
          onClick={() => setStatusFilter("reviewed")}
        >
          Sudah Ditinjau
        </button>

        <button
          type="button"
          className={statusFilter === "ignored" ? "active" : ""}
          onClick={() => setStatusFilter("ignored")}
        >
          Diabaikan
        </button>
      </div>
      {loading ? (
        <p>Memuat laporan...</p>
      ) : filteredReports.length === 0 ? (
        <p>Belum ada laporan komentar.</p>
      ) : (
        <div className="admin-comment-report-list">
          {filteredReports.map((report) => {
            const comment = comments[report.comment_id];

            return (
              <article className="admin-comment-report" key={report.id}>
                <div className="admin-comment-report-top">
                  <strong>Laporan #{report.id}</strong>
                  <span className={`report-status ${report.status}`}>
                    {statusLabel(report.status)}
                  </span>
                </div>

                <p>
                  <strong>Alasan laporan:</strong> {report.reason}
                </p>

                {comment ? (
                  <>
                    <div className="reported-comment">
                      <strong>{comment.name}</strong>
                      <p>{comment.content}</p>

                      <small>
                        Dilaporkan sebanyak: {reportCounts[comment.id] || 0}{" "}
                        kali
                      </small>
                    </div>

                    <small>
                      Artikel:{" "}
                      {articleTitles[comment.article_id] ||
                        "Artikel tidak ditemukan"}
                    </small>
                  </>
                ) : (
                  <p>Komentar sudah tidak tersedia.</p>
                )}

                <small>
                  Dilaporkan:{" "}
                  {new Date(report.created_at).toLocaleString("id-ID")}
                </small>

                <div className="admin-comment-report-actions">
                  {comment && (
                    <button
                      type="button"
                      className="report-delete-button"
                      onClick={() => deleteReportedComment(report)}
                    >
                      Hapus Komentar
                    </button>
                  )}

                  {report.status !== "reviewed" && (
                    <button
                      type="button"
                      onClick={() => updateReportStatus(report.id, "reviewed")}
                    >
                      Tandai Ditinjau
                    </button>
                  )}

                  {report.status !== "ignored" && (
                    <button
                      type="button"
                      onClick={() => updateReportStatus(report.id, "ignored")}
                    >
                      Abaikan
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CommentReports;
