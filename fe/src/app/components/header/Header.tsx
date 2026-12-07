"use client";

import Link from "next/link";
import { FaBars } from "react-icons/fa6";
import { HeaderMenu } from "./HeaderMenu";
import { useState } from "react";
import { HeaderAccount } from "./HeaderAccount";

export const Header = () => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="bg-[#000071] py-[15px] px-[16px]">
      <div className="container mx-auto">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-white font-[800] sm:text-[28px] text-[20px] lg:flex-none flex-1">
            28.ITJobs
          </Link>
          <HeaderMenu showMenu={showMenu} onClose={() => setShowMenu(false)} />
          <HeaderAccount />
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="text-white text-[20px] lg:hidden inline-block ml-[12px]"
            aria-label="Mở menu"
          >
            <FaBars />
          </button>
        </div>
      </div>
    </header>
  );
};
