/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { EditorMCE } from "@/app/components/editor/EditorMCE";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import { toast } from "sonner";
import { positionList, workingFormList } from "@/config/variable";

registerPlugin(FilePondPluginFileValidateType, FilePondPluginImagePreview);

export const FormEdit = (props: { id: string }) => {
  const { id } = props;
  const editorRef = useRef<any>(null);
  const [jobDetail, setJobDetail] = useState<any>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [title, setTitle] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [position, setPosition] = useState("intern");
  const [workingForm, setWorkingForm] = useState("office");
  const [technologies, setTechnologies] = useState("");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadJob = useCallback((silent = false) => {
    if (!silent) {
      setInitialLoading(true);
      setFetchError("");
    }
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/edit/${id}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success" && data.jobDetail) {
          const j = data.jobDetail;
          setJobDetail(j);
          setTitle(j.title || "");
          setSalaryMin(`${j.salaryMin ?? ""}`);
          setSalaryMax(`${j.salaryMax ?? ""}`);
          setPosition(j.position || "intern");
          setWorkingForm(j.workingForm || "office");
          setTechnologies((j.technologies || []).join(", "));
          setExistingImages(Array.isArray(j.images) ? j.images : []);
          setNewImages([]);
        } else if (!silent) {
          const msg = data.message || "Không tìm thấy công việc!";
          setFetchError(msg);
          toast.error(msg);
        }
      })
      .catch(() => {
        if (!silent) {
          setFetchError("Lỗi tải dữ liệu công việc!");
          toast.error("Lỗi tải dữ liệu công việc!");
        }
      })
      .finally(() => {
        if (!silent) setInitialLoading(false);
      });
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleRemoveExistingImage = (urlToRemove: string) => {
    setExistingImages((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Vui lòng nhập tên công việc!");
      return;
    }
    const minVal = salaryMin ? Number(salaryMin) : 0;
    const maxVal = salaryMax ? Number(salaryMax) : 0;
    if (maxVal > 0 && minVal > maxVal) {
      toast.error("Mức lương tối thiểu không được lớn hơn mức lương tối đa!");
      return;
    }

    const description =
      editorRef.current && !editorRef.current.destroyed
        ? editorRef.current.getContent()
        : (jobDetail?.description || "");

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("salaryMin", salaryMin || "0");
    formData.append("salaryMax", salaryMax || "0");
    formData.append("position", position);
    formData.append("workingForm", workingForm);
    formData.append("technologies", technologies.trim());
    formData.append("description", description);
    formData.append("keepImages", JSON.stringify(existingImages));

    for (const item of newImages) {
      if (item?.file instanceof File) {
        formData.append("images", item.file);
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/edit/${id}`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "error") {
        toast.error(data.message);
      } else if (data.code === "success") {
        toast.success(data.message);
        loadJob(true);
      }
    } catch {
      toast.error("Cập nhật công việc thất bại!");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="text-[14px] text-[#666]">Đang tải dữ liệu công việc...</div>;
  }

  if (fetchError || !jobDetail) {
    return (
      <div className="text-center py-[30px] border border-dashed border-[#FFCCCC] rounded-[8px]">
        <div className="text-[14px] text-[#FF0000] mb-[12px]">
          {fetchError || "Không tìm thấy công việc!"}
        </div>
        <Link href="/company-manage/job/list" className="text-[14px] text-[#0088FF] underline">
          ← Quay lại danh sách công việc
        </Link>
      </div>
    );
  }

  const remainingSlots = Math.max(0, 8 - existingImages.length);

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 grid-cols-1 gap-x-[20px] gap-y-[15px]">
      <div className="sm:col-span-2">
        <label htmlFor="title" className="block font-[500] text-[14px] text-black mb-[5px]">
          Tên công việc *
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="salaryMin" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mức lương tối thiểu ($)
        </label>
        <input
          type="number"
          min={0}
          id="salaryMin"
          value={salaryMin}
          onChange={(e) => setSalaryMin(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="salaryMax" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mức lương tối đa ($)
        </label>
        <input
          type="number"
          min={0}
          id="salaryMax"
          value={salaryMax}
          onChange={(e) => setSalaryMax(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="position" className="block font-[500] text-[14px] text-black mb-[5px]">
          Cấp bậc *
        </label>
        <select
          id="position"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[10px] px-[20px] font-[500] text-[14px] text-black bg-white"
        >
          {positionList.map((item, index) => (
            <option key={index} value={item.value}>{item.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="workingForm" className="block font-[500] text-[14px] text-black mb-[5px]">
          Hình thức làm việc *
        </label>
        <select
          id="workingForm"
          value={workingForm}
          onChange={(e) => setWorkingForm(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[10px] px-[20px] font-[500] text-[14px] text-black bg-white"
        >
          {workingFormList.map((item, index) => (
            <option key={index} value={item.value}>{item.label}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="technologies" className="block font-[500] text-[14px] text-black mb-[5px]">
          Các công nghệ (phân cách bằng dấu phẩy)
        </label>
        <input
          type="text"
          id="technologies"
          value={technologies}
          onChange={(e) => setTechnologies(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block font-[500] text-[14px] text-black mb-[5px]">
          Danh sách ảnh (tối đa 8 ảnh)
        </label>
        {existingImages.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-[10px] mb-[12px]">
            {existingImages.map((url, idx) => (
              <div key={idx} className="relative border border-[#DEDEDE] rounded-[6px] overflow-hidden aspect-[4/3]">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveExistingImage(url)}
                  className="absolute top-[4px] right-[4px] w-[22px] h-[22px] rounded-full bg-black/70 text-white text-[13px] flex items-center justify-center cursor-pointer"
                  aria-label="Xóa ảnh"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        {remainingSlots > 0 && (
          <FilePond
            name="images"
            allowMultiple={true}
            allowRemove={true}
            labelIdle={`+ Thêm ảnh mới (còn tối đa ${remainingSlots} ảnh)`}
            acceptedFileTypes={["image/jpeg", "image/png", "image/webp", "image/gif"]}
            files={newImages}
            onupdatefiles={setNewImages}
            maxFiles={remainingSlots}
          />
        )}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="description" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mô tả chi tiết
        </label>
        <EditorMCE editorRef={editorRef} id="description" value={jobDetail.description || ""} />
      </div>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] h-[48px] px-[24px] font-[700] text-[16px] text-white cursor-pointer"
        >
          {loading ? "Đang cập nhật..." : "Cập nhật"}
        </button>
      </div>
    </form>
  );
};
