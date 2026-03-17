"use client";

import { useState, useMemo, useEffect } from "react";
import SearchInput from "../components/shared/search-input";
import StatusFilter from "../components/shared/status-filter";
import Pagination from "../components/shared/pagination";
import CommentTable from "../components/comment/comment-table";
import StarFilter from "../components/shared/star-filter";

interface Comment {
  id: string;
  product: string;
  image?: string;
  user: string;
  content: string;
  stars: number;
  createdAt: string;
  isActive: boolean;
  reviewImages?: string[];
}

export default function CommentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
  const [filterStars, setFilterStars] = useState<"all" | 5 | 4 | 3 | 2 | 1>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [comments, setComments] = useState<Comment[]>([]);
  const perPage = 5;

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await fetch("/api/comment/admin", { cache: "no-store" });
        if (!res.ok) throw new Error(`Lỗi API: ${res.status}`);

        const data = await res.json();
        const formatted = data.map((item: any) => ({
          id: item._id,
          product: item.product?.name,
          image: item.product?.image,
          user: item.user?.name,
          content: item.content,
          stars: item.rating,
          createdAt: item.createdAt,
          isActive: item.isActive,
          reviewImages: item.reviewImages || [],
        }));

        setComments(formatted);
      } catch (error) {
        console.error("❌ Lỗi khi fetch comment:", error);
      }
    };

    fetchComments();
  }, []);

  // Bỏ dấu tiếng Việt để search
  const removeDiacritics = (str = "") =>
    str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");

  // Filter + sort
  const filteredComments = useMemo(() => {
    const rawSearch = searchTerm.trim().toLowerCase();
    const search = removeDiacritics(rawSearch);

    return comments
      .filter((comment) => {
        const commentDate = comment?.createdAt ? new Date(comment.createdAt) : null;
        const combinedValues = `${comment.product} ${comment.user} ${comment.content} ${comment.stars} ${commentDate?.toLocaleDateString("vi-VN")}`;
        const combinedNormalized = removeDiacritics(combinedValues.toLowerCase());

        const matchSearch = !search || combinedNormalized.includes(search);
        const matchStatus =
          filterStatus === "all" ||
          (filterStatus === "active" && comment.isActive) ||
          (filterStatus === "inactive" && !comment.isActive);
        const matchStars = filterStars === "all" || comment.stars === filterStars;

        return matchSearch && matchStatus && matchStars;
      })
      .sort((a, b) => {
        // Active trước
        const statusA = a.isActive ? 1 : 0;
        const statusB = b.isActive ? 1 : 0;
        if (statusB - statusA !== 0) return statusB - statusA;

        // Rồi mới đến ngày
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }, [comments, searchTerm, filterStatus, filterStars]);

  // Pagination
  const totalPages = Math.ceil(filteredComments.length / perPage);
  const paginatedComments = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return filteredComments.slice(start, start + perPage);
  }, [filteredComments, currentPage]);

  // Toggle hiển thị/ẩn
  const toggleStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/comment/admin/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: !comments.find((c) => c.id === id)?.isActive,
        }),
      });

      if (!res.ok) throw new Error(await res.text());

      const { comment: updated } = await res.json();
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      console.error("❌ Lỗi khi cập nhật trạng thái:", err);
    }
  };

  // Reset page khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterStars]);

  return (
    <section className="p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-h3 font-semibold text-gray-800">Quản lý bình luận</h1>

        {/* Bộ lọc */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <SearchInput
            value={searchTerm}
            placeholder="Tìm kiếm nội dung hoặc người dùng..."
            onChange={setSearchTerm}
          />

          <StatusFilter
            value={filterStatus}
            onChange={(value: string) =>
              setFilterStatus(value as "all" | "active" | "inactive")
            }
            options={[
              { label: "Tất cả trạng thái", value: "all" },
              { label: "Hiển thị", value: "active" },
              { label: "Đã ẩn", value: "inactive" },
            ]}
          />

          <StarFilter value={filterStars} onChange={(value) => setFilterStars(value)} />
        </div>
      </div>

      {/* Bảng bình luận */}
      <CommentTable data={paginatedComments} onToggleStatus={toggleStatus} />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}
