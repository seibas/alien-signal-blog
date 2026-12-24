import LoadingSpinner from '@/components/LoadingSpinner';

/** Shown for a moment while the post is being fetched. */
export default function PostSkeleton() {
  return <LoadingSpinner message="Loading..." />;
}
