const SPREADSHEET_ID = '1rJkC-36J7l_SvBzJtpFuKqF8S4NRprkl2g30BSe2wyk';

const SHEET_TABS = [
  {name:'Sheet1',gid:'0'},
  {name:'Sheet2',gid:'186154574'},
  {name:'Sheet3',gid:'485526773'}
];

export async function loadSheetTabs() {
  const sheets = await Promise.all(SHEET_TABS.map(async tab => {
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${tab.gid}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Could not load ${tab.name} (HTTP ${response.status}).`);
    }

    return {name:tab.name,pairs:parsePairCsv(await response.text())};
  }));
  if (!sheets.some(sheet=>sheet.pairs.length)) {
    throw new Error('No matching pairs were found in the spreadsheet tabs.');
  }
  return sheets;
}

export function parsePairCsv(csv) {
  const rows = parseCsvRows(csv);
  if (rows.length<2) return [];

  const headers = rows[0].map(value=>value.replace(/^\uFEFF/,'').trim().toLowerCase());
  const column = name=>headers.indexOf(name.toLowerCase());
  const aColumn = column('A');
  const bColumn = column('B');
  const factColumn = column('Fact');
  const tagColumn = column('Tag');
  if (aColumn<0||bColumn<0) {
    throw new Error('Each Google Sheets tab must have A and B columns for the matching pair.');
  }

  const seen = new Set();
  return rows.slice(1).reduce((pairs,row)=>{
    const a=(row[aColumn]||'').trim();
    const b=(row[bColumn]||'').trim();
    if (!a||!b) return pairs;

    const key=[a.toLowerCase(),b.toLowerCase()].sort().join('\u0000');
    if (seen.has(key)) return pairs;
    seen.add(key);
    pairs.push({
      a,
      b,
      fact:factColumn<0?'':(row[factColumn]||'').trim(),
      tag:tagColumn<0?'History':((row[tagColumn]||'').trim()||'History')
    });
    return pairs;
  },[]);
}

function parseCsvRows(csv) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let index=0;index<csv.length;index+=1) {
    const character=csv[index];
    if (quoted) {
      if (character==='"'&&csv[index+1]==='"') {
        value+='"';
        index+=1;
      } else if (character==='"') {
        quoted=false;
      } else {
        value+=character;
      }
    } else if (character==='"') {
      quoted=true;
    } else if (character===',') {
      row.push(value);
      value='';
    } else if (character==='\n'||character==='\r') {
      if (character==='\r'&&csv[index+1]==='\n') index+=1;
      row.push(value);
      if (row.some(cell=>cell.trim())) rows.push(row);
      row=[];
      value='';
    } else {
      value+=character;
    }
  }

  row.push(value);
  if (row.some(cell=>cell.trim())) rows.push(row);
  return rows;
}
