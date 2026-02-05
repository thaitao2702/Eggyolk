
// This mock API simulates paginated and searchable dropdown data fetching
// Usage: import { mockDropdownApi } from "@/mock/mockDropdownApi";

export type MockDropdownItem = { id: number; name: string };

const MOCK_DATA: MockDropdownItem[] = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
}));

export async function mockDropdownApi({
  page = 1,
  pageSize = 20,
  search = "",
}: {
  page: number;
  pageSize: number;
  search?: string;
}): Promise<{ items: MockDropdownItem[]; hasMore: boolean }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 400));

  let filtered = MOCK_DATA;
  if (search) {
    const lower = search.toLowerCase();
    filtered = filtered.filter((item) => item.name.toLowerCase().includes(lower));
  }
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = filtered.slice(start, end);
  const hasMore = end < filtered.length;
  return { items, hasMore };
}
