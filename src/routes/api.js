import { layanan } from "../server/layanan";
export function GET({ request }) {
  return layanan(request);
}
export function POST({ request }) {
  return layanan(request);
}
