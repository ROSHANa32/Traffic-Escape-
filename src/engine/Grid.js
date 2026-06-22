import { GRID_SIZE } from '../config/gameConfig.js';

export default class Grid {
  constructor(size = GRID_SIZE) {
    this.size = size;
    this.cells = [];
    this.vehicles = [];
    this.clear();
  }

  clear() {
    this.cells = Array.from({ length: this.size }, () =>
      Array.from({ length: this.size }, () => null)
    );
    this.vehicles = [];
  }

  addVehicle(vehicle) {
    const cells = vehicle.getOccupiedCells();
    for (const { row, col } of cells) {
      if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
        return false;
      }
      if (this.cells[row][col] !== null) {
        return false;
      }
    }
    for (const { row, col } of cells) {
      this.cells[row][col] = vehicle.id;
    }
    this.vehicles.push(vehicle);
    return true;
  }

  removeVehicle(vehicleId) {
    const vehicle = this.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return false;

    const cells = vehicle.getOccupiedCells();
    for (const { row, col } of cells) {
      this.cells[row][col] = null;
    }
    this.vehicles = this.vehicles.filter(v => v.id !== vehicleId);
    return true;
  }

  getVehicleById(id) {
    return this.vehicles.find(v => v.id === id) || null;
  }

  isCellOccupied(row, col) {
    if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
      return true; // Out of bounds counts as occupied
    }
    return this.cells[row][col] !== null;
  }

  getCellOccupant(row, col) {
    if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
      return null;
    }
    return this.cells[row][col];
  }

  moveVehicle(vehicleId, newRow, newCol) {
    const vehicle = this.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return false;

    // Remove from current position
    const oldCells = vehicle.getOccupiedCells();
    for (const { row, col } of oldCells) {
      this.cells[row][col] = null;
    }

    // Update position
    const oldRow = vehicle.row;
    const oldCol = vehicle.col;
    vehicle.row = newRow;
    vehicle.col = newCol;

    // Check if new position is valid
    const newCells = vehicle.getOccupiedCells();
    for (const { row, col } of newCells) {
      if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
        // Revert
        vehicle.row = oldRow;
        vehicle.col = oldCol;
        for (const cell of oldCells) {
          this.cells[cell.row][cell.col] = vehicle.id;
        }
        return false;
      }
      if (this.cells[row][col] !== null) {
        // Revert
        vehicle.row = oldRow;
        vehicle.col = oldCol;
        for (const cell of oldCells) {
          this.cells[cell.row][cell.col] = vehicle.id;
        }
        return false;
      }
    }

    // Place at new position
    for (const { row, col } of newCells) {
      this.cells[row][col] = vehicle.id;
    }
    return true;
  }

  clone() {
    const newGrid = new Grid(this.size);
    for (const vehicle of this.vehicles) {
      newGrid.addVehicle(vehicle.clone());
    }
    return newGrid;
  }

  getState() {
    return this.vehicles.map(v => ({
      id: v.id,
      row: v.row,
      col: v.col
    }));
  }
}
