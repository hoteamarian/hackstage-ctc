import { PinEditor } from "@/components/map/editor/PinEditor";

export default function MapEditorPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-6">
      <h1 className="text-h1">Editor de pini</h1>
      <div className="mt-6">
        <PinEditor />
      </div>
    </div>
  );
}
