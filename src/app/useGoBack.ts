import { useNavigate } from 'react-router';

/** Goes to the previous screen, or to `fallback` when the app was opened on this one. */
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();
  return () => {
    const state = window.history.state as { idx?: number } | null;
    if (state?.idx) void navigate(-1);
    else void navigate(fallback, { replace: true });
  };
}
