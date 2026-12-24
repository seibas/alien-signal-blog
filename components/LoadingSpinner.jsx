/** A quiet loading line, without a spinner. */
export default function LoadingSpinner({ message = 'Loading...' }) {
  return <p className="sg-loading" role="status">{message}</p>;
}
