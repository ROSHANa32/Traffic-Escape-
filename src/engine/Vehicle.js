export default class Vehicle {
  constructor({ id, type, orientation, row, col, color, isPlayer = false }) {
    this.id = id;
    this.type = type; // 'car' (2 cells) or 'truck' (3 cells)
    this.orientation = orientation; // 'horizontal' or 'vertical'
    this.row = row;
    this.col = col;
    this.color = color;
    this.isPlayer = isPlayer;
    this.length = type === 'car' ? 2 : 3;
  }

  getOccupiedCells() {
    const cells = [];
    for (let i = 0; i < this.length; i++) {
      if (this.orientation === 'horizontal') {
        cells.push({ row: this.row, col: this.col + i });
      } else {
        cells.push({ row: this.row + i, col: this.col });
      }
    }
    return cells;
  }

  getRightmostCol() {
    if (this.orientation === 'horizontal') {
      return this.col + this.length - 1;
    }
    return this.col;
  }

  getBottomRow() {
    if (this.orientation === 'vertical') {
      return this.row + this.length - 1;
    }
    return this.row;
  }

  canMoveHorizontally() {
    return this.orientation === 'horizontal';
  }

  canMoveVertically() {
    return this.orientation === 'vertical';
  }

  clone() {
    return new Vehicle({
      id: this.id,
      type: this.type,
      orientation: this.orientation,
      row: this.row,
      col: this.col,
      color: this.color,
      isPlayer: this.isPlayer
    });
  }
}
