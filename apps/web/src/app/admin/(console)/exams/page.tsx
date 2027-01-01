import { Exams } from '@/components/admin-portal/Exams';
import { ExamsAdmin } from '@/components/admin-portal/ExamsAdmin';

export default function AdminExamsPage() {
  return (
    <div className="space-y-10">
      <ExamsAdmin />
      <Exams />
    </div>
  );
}
