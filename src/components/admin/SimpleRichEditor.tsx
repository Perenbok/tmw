"use client";

import { useEffect, useRef } from "react";

const COPY = {
  ru: {
    boldTitle: "Жирный",
    italicTitle: "Курсив",
    headingTitle: "Заголовок",
    listBtn: "• Список",
    listTitle: "Список",
    linkBtn: "Ссылка",
    linkTitle: "Ссылка",
    linkPrompt: "Введите URL ссылки (https://...):",
  },
  en: {
    boldTitle: "Bold",
    italicTitle: "Italic",
    headingTitle: "Heading",
    listBtn: "• List",
    listTitle: "List",
    linkBtn: "Link",
    linkTitle: "Link",
    linkPrompt: "Enter link URL (https://...):",
  },
};

export function SimpleRichEditor({
  value,
  onChange,
  lang = "ru",
}: {
  value: string;
  onChange: (html: string) => void;
  lang?: "ru" | "en";
}) {
  const t = COPY[lang];
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  return (
    <div className="border border-carbon bg-white">
      <div className="flex flex-wrap gap-1 border-b border-carbon/20 bg-concrete/40 p-1.5 font-mono text-[11px]">
        <button
          type="button"
          onClick={() => exec("bold")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid font-bold cursor-pointer"
          title={t.boldTitle}
        >
          B
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid italic cursor-pointer"
          title={t.italicTitle}
        >
          I
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "H3")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid font-bold cursor-pointer"
          title={t.headingTitle}
        >
          H
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid cursor-pointer"
          title={t.listTitle}
        >
          {t.listBtn}
        </button>
        <button
          type="button"
          onClick={() => {
            const url = prompt(t.linkPrompt);
            if (url) exec("createLink", url);
          }}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid cursor-pointer"
          title={t.linkTitle}
        >
          {t.linkBtn}
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={() => {
          if (editorRef.current) onChange(editorRef.current.innerHTML);
        }}
        className="min-h-[96px] p-3 text-sm font-sans focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_h3]:font-bold [&_h3]:text-base [&_a]:underline"
      />
    </div>
  );
}
