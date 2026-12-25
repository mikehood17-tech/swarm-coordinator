// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
// AGENT_UNIT: Turns API and network failures into short plain-language messages that keep the server detail.
import { ApiError } from './review_api';
import { ru } from './i18n';

function detailOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err ?? '');
}

/** Plain-language error text for banners and panel-feedback-err notices. */
export function friendlyError(err: unknown): string {
  const detail = detailOf(err).trim();
  const withDetail = (lead: string) => (detail ? `${lead} ${ru('Details:', 'Подробности:')} ${detail}` : lead);
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(detail)) {
    return withDetail(ru("Couldn't reach the server. Check your connection and try again.", 'Не удалось связаться с сервером. Проверьте соединение и повторите попытку.'));
  }
  if (!(err instanceof ApiError)) return detail || ru('Something went wrong. Try again.', 'Что-то пошло не так. Повторите попытку.');
  if (err.status === 401) return withDetail(ru('Your sign-in expired. Sign in again, then retry.', 'Срок сеанса истёк. Войдите снова и повторите попытку.'));
  if (err.status === 403) return withDetail(ru("You don't have access to this repository or action.", 'У вас нет доступа к этому репозиторию или действию.'));
  if (err.status === 404) return withDetail(ru("Couldn't find that review. Check the repository and PR number or ref.", 'Проверка не найдена. Проверьте репозиторий и номер или ссылку PR.'));
  if (err.status === 429) return withDetail(ru('Too many requests right now. Wait a minute and try again.', 'Слишком много запросов. Подождите минуту и повторите попытку.'));
  if (err.status >= 500) return withDetail(ru('The server had a problem. Try again.', 'На сервере произошла ошибка. Повторите попытку.'));
  return detail || ru(`Request failed (HTTP ${err.status}).`, `Запрос завершился ошибкой (HTTP ${err.status}).`);
}
