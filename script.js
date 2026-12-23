const form = document.getElementById('dob-form');
const output = document.getElementById('output');
const resultText = document.getElementById('result-text');
const tableElement = document.getElementById('square-table');
const groupsGrid = document.getElementById('groups-grid');

form.addEventListener('submit', event => {
  event.preventDefault();
  const month = Number(document.getElementById('month').value);
  const day = Number(document.getElementById('day').value);
  const year = Number(document.getElementById('year').value);

  if (!isValidDate(month, day, year)) {
    resultText.textContent = 'Please enter a valid date of birth.';
    tableElement.innerHTML = '';
    groupsGrid.innerHTML = '';
    output.classList.remove('hidden');
    return;
  }

  const ramanujan = buildRamanujanSquare(day, month, year);
  showResult(ramanujan);
});

function isValidDate(month, day, year) {
  if (!Number.isInteger(month) || !Number.isInteger(day) || !Number.isInteger(year)) {
    return false;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 0) {
    return false;
  }
  const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const maxDay = monthLengths[month - 1];
  if (month === 2 && isLeapYear(year)) {
    return day <= 29;
  }
  return day <= maxDay;
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function buildRamanujanSquare(day, month, year) {
  const year1 = Math.floor(year / 100);
  const year2 = year % 100;
  const row1 = [day, month, year1, year2 < 10 ? `0${year2}` : year2];
  const row2 = [year2 + 1, year1 - 1, month - 3, day + 3];
  const row3 = [month - 2, day + 2, year2 + 2, year1 - 2];
  const row4 = [year1 + 1, year2 - 1, day + 1, month - 1];
  const total = day + month + year1 + (year2 < 10 ? Number(`0${year2}`) : year2);
  return { rows: [row1, row2, row3, row4], total };
}

function showResult(square) {
  resultText.textContent = '';

  tableElement.innerHTML = '';
  const colors = ['var(--cell-1)', 'var(--cell-2)', 'var(--cell-3)', 'var(--cell-4)'];
  square.rows.forEach((row, rowIndex) => {
    const rowEl = document.createElement('tr');
    row.forEach(cell => {
      const cellEl = document.createElement('td');
      cellEl.textContent = String(cell);
      cellEl.style.background = colors[rowIndex % colors.length];
      rowEl.appendChild(cellEl);
    });
    tableElement.appendChild(rowEl);
  });
  renderRectangles(square);
  output.classList.remove('hidden');
}

function getQualifyingRectangles(square) {
  const rectangles = [];
  for (let firstRow = 0; firstRow < 4; firstRow += 1) {
    for (let secondRow = firstRow + 1; secondRow < 4; secondRow += 1) {
      for (let firstColumn = 0; firstColumn < 4; firstColumn += 1) {
        for (let secondColumn = firstColumn + 1; secondColumn < 4; secondColumn += 1) {
          const cells = [
            [firstRow, firstColumn],
            [firstRow, secondColumn],
            [secondRow, firstColumn],
            [secondRow, secondColumn]
          ];
          const sum = cells.reduce(
            (total, [rowIndex, columnIndex]) =>
              total + Number(square.rows[rowIndex][columnIndex]),
            0
          );
          if (sum === square.total) {
            rectangles.push({
              label: `R${firstRow + 1}${secondRow + 1}C${firstColumn + 1}${secondColumn + 1}`,
              cells,
              sum
            });
          }
        }
      }
    }
  }
  return rectangles;
}

function findRectangleGroups(rectangles) {
  const groups = [];

  function search(startIndex, selected, occupiedCells) {
    if (selected.length === 4) {
      if (occupiedCells.size === 16) {
        groups.push(selected);
      }
      return;
    }

    for (let index = startIndex; index < rectangles.length; index += 1) {
      const rectangle = rectangles[index];
      const cellKeys = rectangle.cells.map(([row, column]) => `${row},${column}`);
      if (cellKeys.some(cell => occupiedCells.has(cell))) {
        continue;
      }

      const nextOccupied = new Set(occupiedCells);
      cellKeys.forEach(cell => nextOccupied.add(cell));
      search(index + 1, [...selected, rectangle], nextOccupied);
    }
  }

  search(0, [], new Set());
  return groups;
}

function getAdditionalGroup(square) {
  const cellGroups = [
    [[0, 0], [0, 1], [2, 2], [2, 3]],
    [[0, 2], [0, 3], [2, 0], [2, 1]],
    [[1, 0], [1, 1], [3, 2], [3, 3]],
    [[1, 2], [1, 3], [3, 0], [3, 1]]
  ];
  const occupiedCells = new Set();
  const group = cellGroups.map(cells => {
    const sum = cells.reduce((total, [row, column]) =>
      total + Number(square.rows[row][column]), 0);
    for (const [row, column] of cells) {
      const key = `${row},${column}`;
      if (occupiedCells.has(key)) {
        return null;
      }
      occupiedCells.add(key);
    }
    return { cells, sum };
  });

  if (group.some(rectangle => !rectangle || rectangle.sum !== square.total)
    || occupiedCells.size !== 16) {
    return null;
  }
  return group;
}

function renderRectangles(square) {
  const rectangles = getQualifyingRectangles(square);
  const groups = findRectangleGroups(rectangles);
  const additionalGroup = getAdditionalGroup(square);
  if (additionalGroup) {
    groups.push(additionalGroup);
  }
  groupsGrid.innerHTML = '';
  groups.forEach((group, groupIndex) => {
    if (groupIndex === 6) {
      return;
    }
    const displayGroupNumber = groupIndex === 7 ? 7 : groupIndex === 8 ? 8 : groupIndex + 1;
    const card = document.createElement('article');
    card.className = 'group-card';

    const heading = document.createElement('h3');
    heading.textContent = `Group ${displayGroupNumber}`;
    card.appendChild(heading);

    const table = document.createElement('table');
    table.className = 'mini-square';
    table.setAttribute('aria-label', `Group ${displayGroupNumber} rectangle coverage`);
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      const row = document.createElement('tr');
      for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        const cell = document.createElement('td');
        const value = Number(square.rows[rowIndex][columnIndex]);
        cell.textContent = String(value);
        const rectangleIndex = group.findIndex(rectangle =>
          rectangle.cells.some(([rowNumber, columnNumber]) =>
            rowNumber === rowIndex && columnNumber === columnIndex
          )
        );
        let colorIndex = rectangleIndex;
        if (groupIndex === 1) {
          colorIndex = columnIndex;
        } else if (groupIndex === 2) {
          const outerColumns = columnIndex === 0 || columnIndex === 3;
          if (rowIndex < 2) {
            colorIndex = outerColumns ? 0 : 2;
          } else {
            colorIndex = outerColumns ? 1 : 3;
          }
        } else if (groupIndex === 5) {
          if (rowIndex === columnIndex) {
            colorIndex = 0;
          } else if (rowIndex + columnIndex === 3) {
            colorIndex = 1;
          } else if ((rowIndex === 0 || rowIndex === 3)
            && (columnIndex === 1 || columnIndex === 2)) {
            colorIndex = 2;
          } else if ((columnIndex === 0 || columnIndex === 3)
            && (rowIndex === 1 || rowIndex === 2)) {
            colorIndex = 3;
          } else {
            colorIndex = -1;
          }
        }
        if (colorIndex !== -1) {
          cell.classList.add(`rectangle-color-${colorIndex + 1}`);
        }
        row.appendChild(cell);
      }
      table.appendChild(row);
    }
    card.appendChild(table);

    groupsGrid.appendChild(card);
  });
}
