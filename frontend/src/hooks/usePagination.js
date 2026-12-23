import { useState } from "react";

export const usePagination = (initialPage = 1, initialLimit = 12) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const resetPage = () => setPage(1);

  return { page, limit, setPage, setLimit, resetPage };
};

export default usePagination;
