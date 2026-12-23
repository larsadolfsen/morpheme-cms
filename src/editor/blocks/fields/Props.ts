import type { Field } from '../../../schema';

export type Props = { field: Field; value: unknown; onChange: (value: unknown) => void };
