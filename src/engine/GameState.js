import Grid from './Grid.js';
import Vehicle from './Vehicle.js';
import MoveValidator from './MoveValidator.js';
import { EXIT_ROW, STAR_THRESHOLDS } from '../config/gameConfig.js';

export default class GameState {
  constructor(levelData) {
    this.levelData = levelData;
    this.grid = new Grid();
    this.validator = new MoveValidator(this.grid);
    this.moveHistory = [];
    this.moveCount = 0;
    this.isComplete = false;
    this.optimalMoves = levelData.optimalMoves || 10;
    this.initLevel(levelData);
  }

  initLevel(levelData) {
    this.grid.clear();
    this.moveHistory = [];
    this.moveCount = 0;
    this.isComplete = false;

    for (const vData of levelData.vehicles) {
      const vehicle = new Vehicle(vData);
      this.grid.addVehicle(vehicle);
    }
  }

  getMovementRange(vehicleId) {
    return this.validator.getMovementRange(vehicleId);
  }

  moveVehicle(vehicleId, newRow, newCol) {
    const vehicle = this.grid.getVehicleById(vehicleId);
    if (!vehicle) return false;

    const oldRow = vehicle.row;
    const oldCol = vehicle.col;

    if (newRow === oldRow && newCol === oldCol) return false;

    if (!this.validator.isValidMove(vehicleId, newRow, newCol)) return false;

    const success = this.grid.moveVehicle(vehicleId, newRow, newCol);
    if (success) {
      this.moveHistory.push({ vehicleId, oldRow, oldCol, newRow, newCol });
      this.moveCount++;
      this.checkWinCondition();
    }
    return success;
  }

  undo() {
    if (this.moveHistory.length === 0) return false;

    const lastMove = this.moveHistory.pop();
    this.grid.moveVehicle(lastMove.vehicleId, lastMove.oldRow, lastMove.oldCol);
    this.moveCount--;
    this.isComplete = false;
    return true;
  }

  checkWinCondition() {
    const playerVehicle = this.grid.vehicles.find(v => v.isPlayer);
    if (!playerVehicle) return false;

    // Player car must be at the exit row and its rightmost column must be at column 5
    if (playerVehicle.row === EXIT_ROW && playerVehicle.getRightmostCol() >= 5) {
      this.isComplete = true;
      return true;
    }
    return false;
  }

  getStarRating() {
    if (this.optimalMoves <= 0) return 3;
    const ratio = this.moveCount / this.optimalMoves;
    if (ratio <= STAR_THRESHOLDS.three) return 3;
    if (ratio <= STAR_THRESHOLDS.two) return 2;
    if (ratio <= STAR_THRESHOLDS.one) return 1;
    return 1; // Always at least 1 star for completing
  }

  reset() {
    this.initLevel(this.levelData);
  }

  getState() {
    return {
      grid: this.grid.getState(),
      moveCount: this.moveCount,
      isComplete: this.isComplete,
      stars: this.getStarRating()
    };
  }
}
