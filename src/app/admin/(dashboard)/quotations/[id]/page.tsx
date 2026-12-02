import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { listQuotations } from '@/lib/quotations';
import { QuotationEditor } from '@/components/lighting/QuotationEditor';

export default async function EditQuotationPage({ params }: { params: { id: string } }) {
  requireAdmin();
  const quote = params.id === 'new' ? undefined : (await listQuotations()).find((record) => record.id === params.id);
  if (params.id !== 'new' && !quote) notFound();
  return <QuotationEditor initial={quote} />;
}
