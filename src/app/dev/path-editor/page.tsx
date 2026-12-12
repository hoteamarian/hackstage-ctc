import { PathEditor } from "@/components/map/editor/PathEditor";

export default function PathEditorPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <h1 className="text-h1">Editor de alei</h1>
      <div className="mt-6">
        <PathEditor />
      </div>
    </div>
  );
}
