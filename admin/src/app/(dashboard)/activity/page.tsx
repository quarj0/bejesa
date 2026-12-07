"use client";

import { useAdminData } from "@/components/admin/admin-data-provider";
import { AdminButton } from "@/components/ui/admin-button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { useTableQuery } from "@/components/ui/table-query-context";
import { exportCsv } from "@/lib/csv-export";
import { Icons } from "@/lib/icons";
import type { ActivityRecord } from "@/types/admin";

const columns = [
  { key: "actor", label: "Actor", cell: (event: ActivityRecord) => <strong>{event.admin}</strong> },
  { key: "action", label: "Action", cell: (event: ActivityRecord) => event.action },
  { key: "target", label: "Target", cell: (event: ActivityRecord) => event.target },
  { key: "ip", label: "IP address", cell: (event: ActivityRecord) => <span className="font-mono">{event.ip}</span> },
  { key: "time", label: "Time", cell: (event: ActivityRecord) => event.time },
];

export default function ActivityPage() {
  const { activityLog } = useAdminData();
  const table = useTableQuery();

  const exportPage = () => exportCsv(
    "marketlift-audit-log.csv",
    ["ID", "Actor", "Action", "Target", "Target type", "Target ID", "IP address", "Time"],
    activityLog.map((event) => [event.id, event.admin, event.action, event.target, event.targetType, event.targetId, event.ip, event.time]),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity logs"
        description="Audit administrator and automated platform actions."
        actions={
          <AdminButton variant="outline" disabled={!activityLog.length || table?.loading || table?.failed} onClick={exportPage}>
            <Icons.download size={15} /> Export this page
          </AdminButton>
        }
      />
      <DataTable
        rows={activityLog}
        columns={columns}
        selectedLabel="audit events"
        searchPlaceholder="Search action, actor or target…"
        searchText={(event) => `${event.admin} ${event.action} ${event.target}`}
      />
    </div>
  );
}
