export const PAIRS = [
  {a:'Aihole Inscription',b:'Ravikirti',fact:'The Aihole inscription, composed by Ravikirti, praises the Chalukya ruler Pulakeshin II. It is an important source for the Deccan and the conflict with Harsha.',tag:'Chalukyas'},
  {a:'Iqta System',b:'Delhi Sultanate',fact:'The Delhi Sultanate used the iqta system to assign revenue rights to officials called muqtis or iqtadars, who were responsible for administration and maintaining troops.',tag:'Administration'},
  {a:'Kitab-ul-Hind',b:'Al-Biruni',fact:'Al-Biruni wrote Kitab-ul-Hind after studying Indian society, religions, sciences and philosophy. The work is a valuable account of eleventh-century India.',tag:'Literature'},
  {a:'Brahmadeya',b:'Land Grants',fact:'Brahmadeya refers to land grants made to Brahmanas. Such grants influenced agrarian expansion, local power structures and the development of settlements.',tag:'Society'},
  {a:'Amuktamalyada',b:'Krishnadevaraya',fact:'Amuktamalyada is a Telugu work traditionally attributed to Vijayanagara ruler Krishnadevaraya. It is noted for its literary quality and reflections on kingship.',tag:'Vijayanagara'},
  {a:'Uttaramerur',b:'Kudavolai',fact:'Uttaramerur inscriptions describe aspects of Chola village administration. The kudavolai method used a pot and inscribed palm-leaf tickets in selecting committee members.',tag:'Cholas'},
  {a:'Tripartite Struggle',b:'Kannauj',fact:'The Pratiharas, Palas and Rashtrakutas contested control over Kannauj. The struggle reflected the political importance of the Gangetic heartland in early medieval India.',tag:'Early Medieval'},
  {a:'Rajatarangini',b:'Kalhana',fact:'Kalhana composed Rajatarangini in Sanskrit in the twelfth century. It chronicles the kings of Kashmir and is valued for its historical method and literary form.',tag:'Kashmir'},
  {a:'Allahabad Pillar',b:'Harisena',fact:'The Allahabad Pillar inscription, also known as the Prayaga Prashasti, was composed by Harisena and records the achievements and campaigns of Samudragupta.',tag:'Guptas'},
  {a:'Brihadeeswara Temple',b:'Rajaraja Chola I',fact:'Rajaraja Chola I commissioned the Brihadeeswara Temple at Thanjavur. Completed around 1010 CE, it is a landmark of Chola architecture and temple patronage.',tag:'Cholas'},
  {a:'Arthashastra',b:'Kautilya',fact:'The Arthashastra is a treatise on statecraft, administration, economy and diplomacy traditionally associated with Kautilya, also known as Chanakya.',tag:'Mauryas'},
  {a:'Indica',b:'Megasthenes',fact:'Megasthenes, a Greek ambassador at the court of Chandragupta Maurya, wrote Indica. The original text is lost, but fragments survive in later classical works.',tag:'Mauryas'}
];

export const LEVELS_PER_PAGE = 20;
export const ALL_LEVELS_UNLOCKED = true;
export const PAIRS_PER_PUZZLE = 8;
export const BOARD_COLUMNS = 4;

export function getPuzzleCount(sheets) {
  return sheets.reduce((total,sheet)=>total+Math.ceil(sheet.pairs.length/PAIRS_PER_PUZZLE),0);
}

export function getPuzzleDetails(sheets,level) {
  let firstLevel=1;
  for (const sheet of sheets) {
    const puzzlesInSheet=Math.ceil(sheet.pairs.length/PAIRS_PER_PUZZLE);
    if (level>=firstLevel&&level<firstLevel+puzzlesInSheet) {
      const puzzleNumber=level-firstLevel+1;
      const startIndex=(puzzleNumber-1)*PAIRS_PER_PUZZLE;
      return {
        sheetName:sheet.name,
        puzzleNumber,
        puzzlesInSheet,
        isLastInSheet:puzzleNumber===puzzlesInSheet,
        pairs:sheet.pairs.slice(startIndex,startIndex+PAIRS_PER_PUZZLE)
      };
    }
    firstLevel+=puzzlesInSheet;
  }
  return null;
}

export function makeBoard(pairIndices, columns, pairPool=PAIRS) {
  const tiles = pairIndices.flatMap(index => {
    const pair = pairPool[index];
    return [
      {id:`${index}-a`,label:pair.a,pair:index,tag:pair.tag},
      {id:`${index}-b`,label:pair.b,pair:index,tag:pair.tag}
    ];
  });
  let board = shuffle(tiles);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    let hasAdjacentPair = false;
    for (let index = 0; index < board.length; index += 1) {
      if (board[index].pair === board[index + 1]?.pair && index % columns !== columns - 1) {
        hasAdjacentPair = true;
        break;
      }
    }
    if (!hasAdjacentPair) break;
    board = shuffle(board);
  }

  return board;
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}
