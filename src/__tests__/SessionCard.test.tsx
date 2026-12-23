/// <reference types="jest" />
import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';

const sample: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Linked lists and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Lab 2',
  lat: 8.4859,
  lng: 124.6565,
  seats: 5,
  color: '#2563EB',
};

describe('SessionCard', () => {
  it('renders subject, initial, and calls onPress with session id', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <SessionCard session={sample} booked={false} onPress={onPress} />
    );

    expect(getByText('D')).toBeTruthy();
    await fireEvent.press(getByText('Data Structures'));
    expect(onPress).toHaveBeenCalledWith(1);
  });

  it('shows Booked badge when booked and Conflict badge when conflicting', async () => {
    const { getByText, rerender } = await render(
      <SessionCard session={sample} booked onPress={jest.fn()} />
    );
    expect(getByText('Booked')).toBeTruthy();

    await rerender(<SessionCard session={sample} booked={false} conflict onPress={jest.fn()} />);
    expect(getByText('Conflict')).toBeTruthy();
  });
});
