/// <reference types="jest" />
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as bookingsApi from '@/services/bookingsApi';
import * as sessionsApi from '@/services/sessionsApi';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));
jest.mock('@/services/bookingsApi', () => ({
  fetchBookings: jest.fn(),
}));

const mockedSessions = jest.mocked(sessionsApi.fetchSessions);
const mockedBookings = jest.mocked(bookingsApi.fetchBookings);

function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const nav = { navigate: jest.fn() } as unknown as Parameters<typeof SessionsScreen>[0]['navigation'];
  const route = { key: 'Sessions', name: 'Sessions' } as Parameters<typeof SessionsScreen>[0]['route'];

  return render(
    <QueryClientProvider client={client}>
      <SessionsScreen navigation={nav} route={route} />
    </QueryClientProvider>
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedBookings.mockResolvedValue([]);
  });

  it('renders fetched sessions from the mocked service', async () => {
    mockedSessions.mockResolvedValue([
      {
        id: 1,
        subject: 'Data Structures',
        tutor: 'Ana Cruz',
        category: 'Programming',
        description: 'Worked exercises.',
        day: 'Mon',
        start_time: '15:00',
        end_time: '16:30',
        room: 'ICT Lab 2',
        lat: 8.4859,
        lng: 124.6565,
        seats: 5,
        color: '#2563EB',
      },
    ]);

    const { getByText } = await renderScreen();
    await waitFor(() => expect(getByText('Data Structures')).toBeTruthy());
  });

  it('shows error state and Retry button when fetching fails', async () => {
    mockedSessions.mockRejectedValue(new Error('Network offline'));

    const { getByText } = await renderScreen();
    await waitFor(() => {
      expect(getByText('Network offline')).toBeTruthy();
      expect(getByText('Retry')).toBeTruthy();
    });
  });
});
