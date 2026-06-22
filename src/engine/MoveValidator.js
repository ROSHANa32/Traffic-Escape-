import { GRID_SIZE } from '../config/gameConfig.js';

export default class MoveValidator {
  constructor(grid) {
    this.grid = grid;
  }

  /**
   * Get the valid movement range for a vehicle along its orientation axis.
   * Returns { min, max } representing the minimum and maximum position (row or col)
   * the vehicle's origin can move to.
   */
  getMovementRange(vehicleId) {
    const vehicle = this.grid.getVehicleById(vehicleId);
    if (!vehicle) return { min: 0, max: 0 };

    if (vehicle.orientation === 'horizontal') {
      return this.getHorizontalRange(vehicle);
    } else {
      return this.getVerticalRange(vehicle);
    }
  }

  getHorizontalRange(vehicle) {
    let minCol = vehicle.col;
    let maxCol = vehicle.col;

    // Check how far left we can go
    for (let col = vehicle.col - 1; col >= 0; col--) {
      if (this.grid.cells[vehicle.row][col] !== null &&
          this.grid.cells[vehicle.row][col] !== vehicle.id) {
        break;
      }
      minCol = col;
    }

    // Check how far right we can go
    const rightEdge = GRID_SIZE - vehicle.length;
    for (let col = vehicle.col + 1; col <= rightEdge; col++) {
      const endCol = col + vehicle.length - 1;
      let blocked = false;
      for (let c = vehicle.col + vehicle.length; c <= endCol; c++) {
        if (this.grid.cells[vehicle.row][c] !== null &&
            this.grid.cells[vehicle.row][c] !== vehicle.id) {
          blocked = true;
          break;
        }
      }
      if (blocked) break;
      maxCol = col;
    }

    return { min: minCol, max: maxCol };
  }

  getVerticalRange(vehicle) {
    let minRow = vehicle.row;
    let maxRow = vehicle.row;

    // Check how far up we can go
    for (let row = vehicle.row - 1; row >= 0; row--) {
      if (this.grid.cells[row][vehicle.col] !== null &&
          this.grid.cells[row][vehicle.col] !== vehicle.id) {
        break;
      }
      minRow = row;
    }

    // Check how far down we can go
    const bottomEdge = GRID_SIZE - vehicle.length;
    for (let row = vehicle.row + 1; row <= bottomEdge; row++) {
      const endRow = row + vehicle.length - 1;
      let blocked = false;
      for (let r = vehicle.row + vehicle.length; r <= endRow; r++) {
        if (this.grid.cells[r][vehicle.col] !== null &&
            this.grid.cells[r][vehicle.col] !== vehicle.id) {
          blocked = true;
          break;
        }
      }
      if (blocked) break;
      maxRow = row;
    }

    return { min: minRow, max: maxRow };
  }

  /**
   * Check if moving a vehicle to a new position is valid
   */
  isValidMove(vehicleId, newRow, newCol) {
    const vehicle = this.grid.getVehicleById(vehicleId);
    if (!vehicle) return false;

    // Vehicle can only move along its orientation axis
    if (vehicle.orientation === 'horizontal' && newRow !== vehicle.row) {
      return false;
    }
    if (vehicle.orientation === 'vertical' && newCol !== vehicle.col) {
      return false;
    }

    const range = this.getMovementRange(vehicleId);

    if (vehicle.orientation === 'horizontal') {
      return newCol >= range.min && newCol <= range.max;
    } else {
      return newRow >= range.min && newRow <= range.max;
    }
  }
}
