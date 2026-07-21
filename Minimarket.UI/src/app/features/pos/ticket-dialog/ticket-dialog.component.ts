import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PosService, SaleDto } from '../../../core/services/pos.service';

@Component({
  selector: 'app-ticket-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, CurrencyPipe, DatePipe],
  templateUrl: './ticket-dialog.component.html',
  styleUrl: './ticket-dialog.component.scss'
})
export class TicketDialogComponent implements OnInit {
  sale: SaleDto | null = null;
  loading: boolean = true;

  constructor(
    public dialogRef: MatDialogRef<TicketDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { saleId: number },
    private posService: PosService
  ) {}

  ngOnInit(): void {
    this.posService.getSaleById(this.data.saleId).subscribe({
      next: (sale) => {
        this.sale = sale;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading sale', err);
        this.loading = false;
      }
    });
  }

  printTicket(): void {
    window.print();
  }

  close(): void {
    this.dialogRef.close();
  }
}
