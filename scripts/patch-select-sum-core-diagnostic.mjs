import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const once = (source, before, after, label) => {
  const count = source.split(before).length - 1;
  if (count !== 1) throw new Error(label + ': expected one exact anchor, found ' + count);
  return source.replace(before, after);
};
const edit = (path, transform) => {
  const absolute = resolve(root, path);
  const before = readFileSync(absolute, 'utf8');
  const after = transform(before);
  if (after === before) throw new Error(path + ': patch made no change');
  writeFileSync(absolute, after);
};

edit('cpp/ygo/libgroup.cpp', source => {
  source = once(source, '#include <algorithm> //std::find, std::remove, std::includes, std::set_intersection',
    '#include <algorithm> //std::find, std::remove, std::includes, std::set_intersection\n#include <cstdio>\n#include "emscripten.h"\n#define OCGCORE_SELECT_SUM_TRACE_LOG(...) do { char trace_buffer[512]; std::snprintf(trace_buffer, sizeof(trace_buffer), __VA_ARGS__); EM_ASM({ console.log(UTF8ToString($0)); }, trace_buffer); } while(0)',
    'libgroup include');
  const equalAnchor = 'if(!field::check_with_sum_limit_m(cv, acc, 0, min, max, mcount, nullptr)) {';
  const equalTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
  OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] PRECHECK_EQUAL acc=%u min=%d max=%d must=%d count=%zu\\n", acc, min, max, mcount, cv.size());
  for(auto* pcard : cv)
    OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] PRECHECK_CARD ptr=%p cardid=%u code=%u controller=%u location=%u sequence=%u amount=%u\\n",
      (void*)pcard, pcard->cardid, pcard->data.code, pcard->current.controler, pcard->current.location, pcard->current.sequence, pcard->sum_param);
#endif
  ${equalAnchor}`;
  source = once(source, equalAnchor, equalTrace, 'equal precheck');
  const greaterAnchor = 'if(!field::check_with_sum_greater_limit_m(cv, acc, 0, 0xffff, mcount, nullptr)) {';
  const greaterTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
  OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] PRECHECK_GREATER acc=%u must=%d count=%zu\\n", acc, mcount, cv.size());
  for(auto* pcard : cv)
    OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] PRECHECK_CARD ptr=%p cardid=%u code=%u controller=%u location=%u sequence=%u amount=%u\\n",
      (void*)pcard, pcard->cardid, pcard->data.code, pcard->current.controler, pcard->current.location, pcard->current.sequence, pcard->sum_param);
#endif
  ${greaterAnchor}`;
  source = once(source, greaterAnchor, greaterTrace, 'greater precheck');
  return source;
});

edit('cpp/ygo/playerop.cpp', source => {
  source = once(source, '#include <algorithm> //std::sort, std::unique',
    '#include <algorithm> //std::sort, std::unique\n#include <cstdio>\n#include "emscripten.h"\n#define OCGCORE_SELECT_SUM_TRACE_LOG(...) do { char trace_buffer[512]; std::snprintf(trace_buffer, sizeof(trace_buffer), __VA_ARGS__); EM_ASM({ console.log(UTF8ToString($0)); }, trace_buffer); } while(0)',
    'playerop include');
  const start = source.indexOf('bool field::process(Processors::SelectSum& arg) {');
  const end = source.indexOf('bool field::process(Processors::SortCard& arg) {', start);
  if (start < 0 || end < 0) throw new Error('Could not isolate pinned SelectSum processor');
  let section = source.slice(start, end);
  const sortAnchor = '\t\tstd::sort(core.select_cards.begin(), core.select_cards.end(), card::card_operation_sort);';
  const sortTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
        OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] PROMPT_PRE_SORT count=%zu acc=%u min=%d max=%d must=%zu\\n",
          core.select_cards.size(), acc, min, max, core.must_select_cards.size());
        for(auto* pcard : core.select_cards)
          OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] CANDIDATE_PRE_SORT ptr=%p cardid=%u code=%u controller=%u location=%u sequence=%u amount=%u\\n",
            (void*)pcard, pcard->cardid, pcard->data.code, pcard->current.controler, pcard->current.location, pcard->current.sequence, pcard->sum_param);
#endif
${sortAnchor}
#ifdef OCGCORE_SELECT_SUM_TRACE
        for(auto* pcard : core.select_cards)
          OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] CANDIDATE_PROMPT_ORDER ptr=%p cardid=%u code=%u controller=%u location=%u sequence=%u amount=%u\\n",
            (void*)pcard, pcard->cardid, pcard->data.code, pcard->current.controler, pcard->current.location, pcard->current.sequence, pcard->sum_param);
#endif`;
  section = once(section, sortAnchor, sortTrace, 'SelectSum prompt sort');
  const parseAnchor = '\t\tif(!parse_response_cards(false)) {';
  const parseTrace = `        if(!parse_response_cards(false)) {
#ifdef OCGCORE_SELECT_SUM_TRACE
            OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESPONSE_PARSE_RETRY raw_type=%d\\n", returns.at<int32_t>(0));
#endif`;
  section = once(section, parseAnchor, parseTrace, 'SelectSum response parse');
  const totAnchor = '\t\tint32_t tot = static_cast<int32_t>(return_cards.list.size());';
  const responseTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
        OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESPONSE_SELECTED count=%zu raw_type=%d raw_count=%u\\n",
          return_cards.list.size(), returns.at<int32_t>(0), returns.at<uint32_t>(1));
        for(auto* pcard : return_cards.list)
          OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESPONSE_CARD ptr=%p cardid=%u code=%u controller=%u location=%u sequence=%u amount=%u\\n",
            (void*)pcard, pcard->cardid, pcard->data.code, pcard->current.controler, pcard->current.location, pcard->current.sequence, pcard->sum_param);
#endif
${totAnchor}`;
  section = once(section, totAnchor, responseTrace, 'SelectSum resolved response');
  const exactAnchor = '\t\t\tif(!select_sum_check1(oparam, tot + mcount, 0, acc)) {';
  const exactTrace = `            if(!select_sum_check1(oparam, tot + mcount, 0, acc)) {
#ifdef OCGCORE_SELECT_SUM_TRACE
                OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESULT RETRY reason=exact_sum selected=%d mandatory=%d amount=%u\\n", tot, mcount, acc);
#endif`;
  section = once(section, exactAnchor, exactTrace, 'SelectSum exact retry');
  const exactAccept = '\t\t\treturn TRUE;\n\t\t} else {';
  const exactAcceptTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
            OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESULT ACCEPT mode=exact_sum selected=%d mandatory=%d amount=%u\\n", tot, mcount, acc);
#endif
            return TRUE;
        } else {`;
  section = once(section, exactAccept, exactAcceptTrace, 'SelectSum exact accept');
  const maxBounds = '\t\t\tif(tot < min || tot > max) {';
  const maxBoundsTrace = `            if(tot < min || tot > max) {
#ifdef OCGCORE_SELECT_SUM_TRACE
                OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESULT RETRY reason=count_bounds selected=%d min=%d max=%d\\n", tot, min, max);
#endif`;
  section = once(section, maxBounds, maxBoundsTrace, 'SelectSum count bounds');
  const greaterFail = '\t\t\tif(mx < acc || sum - mn >= acc) {';
  const greaterFailTrace = `            if(mx < acc || sum - mn >= acc) {
#ifdef OCGCORE_SELECT_SUM_TRACE
                OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESULT RETRY reason=select_max_bounds selected=%d amount=%u min_sum=%d max_sum=%d\\n", tot, acc, sum, mx);
#endif`;
  section = once(section, greaterFail, greaterFailTrace, 'SelectSum greater retry');
  const greaterAccept = '\t\t\treturn TRUE;\n\t\t}\n\t}\n\treturn TRUE;';
  const greaterAcceptTrace = `#ifdef OCGCORE_SELECT_SUM_TRACE
            OCGCORE_SELECT_SUM_TRACE_LOG( "[SELECT_SUM_TRACE] RESULT ACCEPT mode=select_max selected=%d amount=%u min_sum=%d max_sum=%d\\n", tot, acc, sum, mx);
#endif
            return TRUE;
        }
    }
    return TRUE;`;
  section = once(section, greaterAccept, greaterAcceptTrace, 'SelectSum greater accept');
  return source.slice(0, start) + section + source.slice(end);
});

edit('scripts/build-lib.js', source => {
  const anchor = '  bundle: true,';
  return once(source, anchor, '  bundle: true,\\n  platform: "node",', 'diagnostic Node bundler platform');
});

edit('scripts/build.sh', source => {
  const needle = '  -Os -g0 --closure 1 -sASSERTIONS=0';
  const replacement = '  -Os -g0 --closure 1 -sASSERTIONS=0 -DOCGCORE_SELECT_SUM_TRACE=1';
  const count = source.split(needle).length - 1;
  if (count !== 2) throw new Error('build.sh: expected two em++ invocations, found ' + count);
  source = source.split(needle).join(replacement);
  const environmentNeedle = '-sENVIRONMENT=web';
  const environmentCount = source.split(environmentNeedle).length - 1;
  if (environmentCount !== 2) throw new Error('build.sh: expected two web-only environment flags, found ' + environmentCount);
  return source.split(environmentNeedle).join('-sENVIRONMENT=web,node');
});

console.log('Applied compile-time-only SELECT_SUM trace to pinned Core and both WASM builds.');
