import type { LoaderFunctionArgs } from 'react-router-dom';
import { loadApp } from './index';

export async function loader({ params }: LoaderFunctionArgs) {
  return params.id ? ((await loadApp(params.id)) ?? null) : null;
}
