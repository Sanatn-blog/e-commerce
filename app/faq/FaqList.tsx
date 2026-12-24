"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { INPUT, LABEL, TEXT_ACTION } from "../components/formStyles";

export interface FaqGroup {
  title: string;
  questions: {
    question: string;
    answer: string;
    link?: { href: string; label: string };
  }[];
}

export default function FaqList({ groups }: { groups: FaqGroup[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;

  const visible = groups
    .map((group) => ({
      ...group,
      questions: group.questions.filter(({ question, answer }) => {
        const text = `${group.title} ${question} ${answer}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.questions.length > 0);
  const count = visible.reduce((sum, group) => sum + group.questions.length, 0);

  return (
    <>
      <div>
        <label htmlFor="faq-search" className={LABEL}>
          Search the questions
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-500"
            aria-hidden="true"
          />
          <input
            id="faq-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="For example, refund"
            className={`${INPUT} pl-12`}
          />
        </div>
        <p role="status" className="text-sm text-gray-600">
          {searching && (
            <span className="mt-2 block">
              {count === 0
                ? "No questions match. Try another word, or contact us below."
                : `${count} ${count === 1 ? "question" : "questions"} found`}
            </span>
          )}
        </p>
      </div>

      {visible.map(({ title, questions }) => (
        <section
          key={title}
          aria-label={title}
          className="rounded-xl border border-gray-200 bg-white px-4 pt-4 sm:px-6 sm:pt-6"
        >
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <div className="mt-2 divide-y divide-gray-200">
            {questions.map(({ question, answer, link }) => (
              // A search opens its results, as the match is often in the answer
              <details key={question} open={searching} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded py-3 font-medium text-gray-900 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-rose-600 [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <div className="max-w-prose pb-5 leading-7 text-gray-600">
                  <p>{answer}</p>
                  {link && (
                    <Link
                      href={link.href}
                      className={`mt-2 inline-block ${TEXT_ACTION}`}
                    >
                      {link.label}
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
