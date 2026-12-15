export default function checkbox() {
  document.querySelectorAll<HTMLInputElement>('input[data-indeterminate]').forEach((input) => {
    input.indeterminate = true;
  });
}
