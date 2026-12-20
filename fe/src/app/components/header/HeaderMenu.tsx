/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaAngleDown, FaAngleRight, FaXmark } from "react-icons/fa6";

export const HeaderMenu = (props: {
  showMenu: boolean;
  onClose: () => void;
}) => {
  const { showMenu, onClose } = props;
  const { isLogin } = useAuth();
  const [cityList, setCityList] = useState<any[]>([]);
  const [companyList, setCompanyList] = useState<any[]>([]);
  const [openSub1, setOpenSub1] = useState<number | null>(null);
  const [openSub2, setOpenSub2] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/city/list`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setCityList(data.cityList || []);
      })
      .catch(() => {});

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/list?limitItems=5`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setCompanyList(data.companyList || []);
      })
      .catch(() => {});
  }, []);

  const menuList = [
    {
      name: "Việc Làm IT",
      link: "/search",
      children: [
        {
          name: "Việc làm IT theo kỹ năng",
          link: "/search",
          children: [
            { name: "Javascript", link: "/search?language=Javascript", children: null },
            { name: "TypeScript", link: "/search?language=TypeScript", children: null },
            { name: "ReactJS", link: "/search?language=ReactJS", children: null },
            { name: "NodeJS", link: "/search?language=NodeJS", children: null },
            { name: "Java", link: "/search?language=Java", children: null },
            { name: "Python", link: "/search?language=Python", children: null },
          ],
        },
        {
          name: "Việc làm IT theo thành phố",
          link: "/search",
          children:
            cityList.length > 0
              ? cityList.slice(0, 6).map((c) => ({
                  name: c.name,
                  link: `/search?city=${encodeURIComponent(c.name)}`,
                  children: null,
                }))
              : [
                  { name: "Hà Nội", link: "/search?city=Hà%20Nội", children: null },
                  { name: "Đà Nẵng", link: "/search?city=Đà%20Nẵng", children: null },
                  { name: "Hồ Chí Minh", link: "/search?city=Hồ%20Chí%20Minh", children: null },
                ],
        },
      ],
    },
    {
      name: "Top Công Ty IT",
      link: "/company/list",
      children:
        companyList.length > 0
          ? companyList.map((c) => ({
              name: c.companyName,
              link: `/company/detail/${c.id}`,
              children: null,
            }))
          : null,
    },
    {
      name: "Nhà Tuyển Dụng",
      link: "/company/login",
      isLogin: false,
      children: [
        { name: "Đăng Nhập", link: "/company/login", children: null },
        { name: "Đăng Ký", link: "/company/register", children: null },
      ],
    },
  ];

  return (
    <>
      {showMenu && (
        <div
          className="fixed inset-0 bg-black/50 z-[998] lg:hidden"
          onClick={onClose}
        />
      )}
      <nav
        className={
          "lg:block " +
          (showMenu
            ? "fixed top-0 left-0 w-[280px] h-[100vh] z-[999] bg-[#000056] overflow-y-auto p-[16px] lg:static lg:w-auto lg:h-auto lg:bg-transparent lg:overflow-visible lg:p-0"
            : "hidden")
        }
      >
        {showMenu && (
          <div className="flex items-center justify-between pb-[12px] mb-[12px] border-b border-white/20 lg:hidden">
            <span className="text-white font-[800] text-[20px]">ITJobs</span>
            <button
              type="button"
              onClick={onClose}
              className="text-white text-[22px]"
              aria-label="Đóng menu"
            >
              <FaXmark />
            </button>
          </div>
        )}
        <ul className="flex gap-x-[30px] flex-wrap">
          {menuList.map((menu, index) => (
            <li
              key={index}
              className={
                "inline-flex lg:w-auto w-full lg:justify-start justify-between p-[10px] items-center gap-x-[8px] relative group/sub-1 flex-wrap " +
                (menu.isLogin !== undefined && menu.isLogin !== isLogin ? "hidden" : "")
              }
            >
              <Link
                href={menu.link}
                onClick={onClose}
                className="text-white font-[600] text-[16px]"
              >
                {menu.name}
              </Link>
              {menu.children && (
                <button
                  type="button"
                  onClick={() => setOpenSub1((prev) => (prev === index ? null : index))}
                  className="text-white text-[16px] p-[4px] lg:pointer-events-none cursor-pointer"
                  aria-label={`Mở menu con ${menu.name}`}
                >
                  <FaAngleDown className={openSub1 === index ? "rotate-180 transition-transform lg:rotate-0" : "transition-transform"} />
                </button>
              )}
              {menu.children && (
                <ul
                  className={
                    "lg:absolute relative lg:top-[100%] top-0 left-[0px] lg:w-[260px] w-full bg-[#000065] lg:hidden lg:group-hover/sub-1:block z-[999] rounded-[4px] shadow-lg " +
                    (openSub1 === index ? "block" : "hidden")
                  }
                >
                  {menu.children.map((menuSub1, indexSub1) => {
                    const subKey = `${index}-${indexSub1}`;
                    return (
                      <li
                        key={indexSub1}
                        className="py-[10px] px-[16px] rounded-[4px] flex items-center justify-between hover:bg-[#000096] relative group/sub-2 flex-wrap"
                      >
                        <Link
                          href={menuSub1.link}
                          onClick={onClose}
                          className="text-white font-[600] text-[15px] flex-1"
                        >
                          {menuSub1.name}
                        </Link>
                        {menuSub1.children && (
                          <button
                            type="button"
                            onClick={() => setOpenSub2((prev) => (prev === subKey ? null : subKey))}
                            className="text-white text-[14px] p-[4px] lg:pointer-events-none cursor-pointer"
                            aria-label={`Mở menu con ${menuSub1.name}`}
                          >
                            <FaAngleRight className={openSub2 === subKey ? "rotate-90 transition-transform lg:rotate-0" : "transition-transform"} />
                          </button>
                        )}
                        {menuSub1.children && (
                          <ul
                            className={
                              "lg:absolute relative top-[0px] lg:left-[100%] left-0 lg:w-[220px] w-full bg-[#000065] lg:hidden lg:group-hover/sub-2:block z-[999] rounded-[4px] shadow-lg " +
                              (openSub2 === subKey ? "block" : "hidden")
                            }
                          >
                            {menuSub1.children.map((menuSub2, indexSub2) => (
                              <li
                                key={indexSub2}
                                className="py-[10px] px-[16px] rounded-[4px] flex items-center justify-between hover:bg-[#000096]"
                              >
                                <Link
                                  href={menuSub2.link}
                                  onClick={onClose}
                                  className="text-white font-[500] text-[14px] w-full"
                                >
                                  {menuSub2.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
};
