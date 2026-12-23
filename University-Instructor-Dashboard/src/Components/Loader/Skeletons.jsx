/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
// Soft shapes that show where things will be while a page loads, in the
// green dashboard style. Screen readers hear "Loading..." once.
import { PANEL, TILE } from "../../helpers/ui";

// One grey-green shape.
export const Bone = ({ className = "", style }) => (
  <span
    aria-hidden="true"
    style={style}
    className={`block rounded-xl bg-[#E4ECE7] animate-pulse motion-reduce:animate-none ${className}`}
  />
);

// Tells screen readers that the page is loading.
export const Loading = ({ children, className = "" }) => (
  <div role="status" aria-busy="true" className={className}>
    <span className="sr-only">Loading...</span>
    {children}
  </div>
);

// Rows with a round photo, two lines and a small label on the right.
export const ListSkeleton = ({ rows = 4 }) => (
  <Loading className="divide-y divide-slate-100">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-3 px-5 py-4">
        <Bone className="h-10 w-10 shrink-0 !rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Bone className={`h-3.5 ${i % 2 ? "w-2/5" : "w-1/2"}`} />
          <Bone className={`h-3 ${i % 2 ? "w-3/4" : "w-2/3"}`} />
        </div>
        <Bone className="hidden h-6 w-16 shrink-0 !rounded-full sm:block" />
      </div>
    ))}
  </Loading>
);

// A grid of cards: an icon, a title, two lines and two labels.
export const CardsSkeleton = ({ count = 6, isTall = false }) => (
  <Loading className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`${TILE} space-y-3 p-5`}>
        <div className="flex items-center gap-3">
          <Bone className="h-11 w-11 shrink-0 !rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Bone className="h-3.5 w-3/5" />
            <Bone className="h-3 w-2/5" />
          </div>
        </div>
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-4/5" />
        {isTall && <Bone className="h-24 w-full !rounded-2xl" />}
        <div className="flex gap-2 pt-1">
          <Bone className="h-6 w-20 !rounded-full" />
          <Bone className="h-6 w-14 !rounded-full" />
        </div>
      </div>
    ))}
  </Loading>
);

// A table: a header bar and rows of cells.
export const TableSkeleton = ({ rows = 6 }) => (
  <Loading className={`${PANEL} p-4 sm:p-5`}>
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Bone className="h-10 w-full max-w-xs !rounded-full" />
      <Bone className="h-10 w-24 !rounded-full" />
      <Bone className="h-10 w-24 !rounded-full" />
    </div>
    <Bone className="mb-2 h-10 w-full !rounded-[14px] !bg-[#EFF4F1]" />
    {Array.from({ length: rows }, (_, i) => (
      <div
        key={i}
        className="grid grid-cols-[2fr_1fr_1fr_80px] items-center gap-4 border-b border-slate-100 px-2 py-3.5 last:border-0"
      >
        <Bone className={`h-3.5 ${i % 3 ? "w-3/4" : "w-1/2"}`} />
        <Bone className="h-3.5 w-2/3" />
        <Bone className="h-3.5 w-1/2" />
        <Bone className="h-7 w-16 !rounded-full" />
      </div>
    ))}
  </Loading>
);

// A form: labels and boxes, then a button.
export const FormSkeleton = ({ fields = 6 }) => (
  <Loading className={`${PANEL} p-5 sm:p-7`}>
    <div className="grid gap-5 sm:grid-cols-2">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Bone className="h-3 w-24" />
          <Bone className="h-11 w-full !rounded-2xl" />
        </div>
      ))}
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <Bone className="h-10 w-24 !rounded-full" />
      <Bone className="h-10 w-32 !rounded-full" />
    </div>
  </Loading>
);

// The title row of a page and a row of round tabs.
export const HeadSkeleton = ({ hasTabs = true }) => (
  <div aria-hidden="true" className="mb-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-2">
        <Bone className="h-6 w-48" />
        <Bone className="h-3.5 w-64" />
      </div>
      <Bone className="h-10 w-36 !rounded-full" />
    </div>
    {hasTabs && (
      <div className="flex gap-2 overflow-hidden">
        {[24, 20, 28, 20, 24].map((width, i) => (
          <Bone
            key={i}
            className="h-9 shrink-0 !rounded-full"
            style={{ width: width * 4 }}
          />
        ))}
      </div>
    )}
  </div>
);

// The whole dashboard while the login is checked: menu, top bar and page.
export const AppSkeleton = () => (
  <Loading className="relative isolate min-h-screen">
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
    </div>
    <div
      aria-hidden="true"
      className="fixed inset-y-3 left-3 hidden w-64 flex-col gap-2 p-4 lg:flex"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="h-11 w-11 rounded-2xl bg-white/90" />
        <span className="h-4 w-32 rounded-lg bg-white/30" />
      </div>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="flex h-10 items-center gap-3 px-2">
          <span className="h-7 w-7 rounded-xl bg-white/25" />
          <span
            className="h-3 rounded-md bg-white/25"
            style={{ width: 70 + ((i * 37) % 60) }}
          />
        </div>
      ))}
    </div>
    <div className="lg:ps-[17.5rem] lg:pe-3 lg:pt-3">
      <div className="min-h-screen bg-[#F3F6F4] px-4 py-5 sm:px-6 lg:mb-3 lg:min-h-[calc(100vh-24px)] lg:rounded-[30px] lg:px-7 lg:shadow-[0_30px_70px_-30px_rgba(5,45,25,0.6)]">
        <div className="mb-6 flex items-center justify-between gap-3 lg:pt-3">
          <div className="space-y-2">
            <Bone className="h-6 w-52" />
            <Bone className="h-3.5 w-36" />
          </div>
          <div className="flex gap-2">
            <Bone className="h-10 w-10 !rounded-full" />
            <Bone className="h-10 w-10 !rounded-full" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`${PANEL} space-y-3 p-5`}>
              <Bone className="h-10 w-10 !rounded-2xl" />
              <Bone className="h-7 w-20" />
              <Bone className="h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
          <div className={`${PANEL} p-5`}>
            <Bone className="mb-5 h-4 w-40" />
            <Bone className="h-56 w-full !rounded-2xl" />
          </div>
          <div className={`${PANEL} p-5`}>
            <Bone className="mb-5 h-4 w-32" />
            <Bone className="mx-auto h-40 w-40 !rounded-full" />
          </div>
        </div>
      </div>
    </div>
  </Loading>
);
