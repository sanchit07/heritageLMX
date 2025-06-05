import { Sidebar } from "@/components/sidebar";

interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg font-medium text-text-primary mb-2">No Data Available</div>
            <div className="text-text-secondary">No data is available to show on this page</div>
          </div>
        </div>
      </div>
    </div>
  );
}