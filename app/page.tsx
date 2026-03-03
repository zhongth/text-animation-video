import { StudioShell } from "@/components/studio/StudioShell";

type SearchParamValue = string | string[] | undefined;
type SearchParamRecord = Record<string, SearchParamValue>;

interface PageProps {
  searchParams?: SearchParamRecord | Promise<SearchParamRecord>;
}

const buildInitialSearch = (searchParams: SearchParamRecord): string => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string") {
      params.set(key, value);
      continue;
    }

    if (Array.isArray(value) && value.length > 0) {
      params.set(key, value[0] ?? "");
    }
  }

  return params.toString();
};

export default async function Page({ searchParams }: PageProps) {
  const resolvedSearchParams = (searchParams ? await searchParams : {}) as SearchParamRecord;
  const initialSearch = buildInitialSearch(resolvedSearchParams);

  return <StudioShell initialSearch={initialSearch} />;
}
