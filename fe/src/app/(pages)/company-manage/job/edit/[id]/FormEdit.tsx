/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { EditorMCE } from "@/app/components/editor/EditorMCE";
import { useEffect, useRef, useState } from "react";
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
  const [title, setTitle] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [position, setPosition] = useState("intern");
  const [workingForm, setWorkingForm] = useState("office");
  const [technologies, setTechnologies] = useState("");
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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
          if (Array.isArray(j.images) && j.images.length > 0) {
            setImages(j.images.map((url: string) => ({ source: url })));
          }
        } else {
          toast.error(data.message || "Không tìm thấy công việc!");
        }
      })
      .catch(() => toast.error("Lỗi tải dữ liệu công việc!"));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Vui lòng nhập tên công việc!");
      return;
    }

    const description = editorRef.current ? editorRef.current.getContent() : (jobDetail?.description || "");

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("salaryMin", salaryMin || "0");
    formData.append("salaryMax", salaryMax || "0");
    formData.append("position", position);
    formData.append("workingForm", workingForm);
    formData.append("technologies", technologies.trim());
    formData.append("description", description);

    // Giữ lại các ảnh cũ chưa bị xóa + upload ảnh mới
    const keptUrls: string[] = [];
    for (const item of images) {
      if (item?.file instanceof File) {
        formData.append("images", item.file);
      } else if (typeof item?.source === "string") {
        keptUrls.push(item.source);
      }
    }
    formData.append("keepImages", JSON.stringify(keptUrls));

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
      }
    } catch {
      toast.error("Cập nhật công việc thất bại!");
    } finally {
      setLoading(false);
    }
  };

  if (!jobDetail) {
    return <div className="text-[14px] text-[#666]">Đang tải dữ liệu công việc...</div>;
  }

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
        <label htmlFor="images" className="block font-[500] text-[14px] text-black mb-[5px]">
          Danh sách ảnh
        </label>
        <FilePond
          name="images"
          allowMultiple={true}
          allowRemove={true}
          labelIdle="+"
          acceptedFileTypes={["image/*"]}
          files={images}
          onupdatefiles={setImages}
          maxFiles={8}
        />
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
