import { create } from 'zustand';
import { mockTickets } from '../data/mockData';
import type { Ticket } from '../data/mockData';

interface TicketState {
  tickets: Ticket[];
  loadTickets: () => void;
  addTicket: (ticket: Ticket) => void;
  updateTicket: (id: string, updates: Partial<Ticket>) => void;
}

export const useTicketStore = create<TicketState>((set) => ({
  tickets: [],
  
  loadTickets: () => {
    const savedTickets = localStorage.getItem('helpdesk_tickets');
    if (savedTickets) {
      try {
        set({ tickets: JSON.parse(savedTickets) });
      } catch (e) {
        localStorage.setItem('helpdesk_tickets', JSON.stringify(mockTickets));
        set({ tickets: mockTickets });
      }
    } else {
      localStorage.setItem('helpdesk_tickets', JSON.stringify(mockTickets));
      set({ tickets: mockTickets });
    }
  },
  
  addTicket: (newTicket) => {
    set((state) => {
      const updatedTickets = [newTicket, ...state.tickets];
      localStorage.setItem('helpdesk_tickets', JSON.stringify(updatedTickets));
      return { tickets: updatedTickets };
    });
  },
  
  updateTicket: (id, updates) => {
    set((state) => {
      const updatedTickets = state.tickets.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      });
      localStorage.setItem('helpdesk_tickets', JSON.stringify(updatedTickets));
      return { tickets: updatedTickets };
    });
  },
}));
