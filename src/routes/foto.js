import { layanan } from "../server/layanan";
export function GET({ request }) {
  return layanan(request, true);
}
