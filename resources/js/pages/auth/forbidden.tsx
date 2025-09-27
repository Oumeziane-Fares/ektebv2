import { Head } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import { Forbidden403 } from '@/components/ui/common';


export default function Forbidden() {
  return (
    <NewAppLayout>
      <Head title="Forbidden" />
      <Forbidden403 />
    </NewAppLayout>
  );
}
