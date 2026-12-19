"use client";

import { useEffect, useRef } from "react";

export function SimpleRichEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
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
          title="Жирный"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid italic cursor-pointer"
          title="Курсив"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "H3")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid font-bold cursor-pointer"
          title="Заголовок"
        >
          H
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid cursor-pointer"
          title="Список"
        >
          • Список
        </button>
        <button
          type="button"
          onClick={() => {
            const url = prompt("Введите URL ссылки (https://...):");
            if (url) exec("createLink", url);
          }}
          className="px-2 py-1 border border-carbon/30 bg-white hover:bg-acid cursor-pointer"
          title="Ссылка"
        >
          Ссылка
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
