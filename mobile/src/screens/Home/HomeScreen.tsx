/**
 * Home Screen
 * Main dashboard for the app
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Title, Card, Button, Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchTrialStatus } from '../../store/slices/trialSlice';
import { spacing } from '../../theme';

const HomeScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { isTrialActive, daysRemaining } = useSelector((state: RootState) => state.trial);
  const { isRecording } = useSelector((state: RootState) => state.session);

  useEffect(() => {
    dispatch(fetchTrialStatus());
  }, [dispatch]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Welcome, {user?.fullName}!</Title>

        {isTrialActive && (
          <Card style={styles.trialCard}>
            <Card.Content>
              <Text style={styles.trialText}>
                🎉 Free Trial: {daysRemaining} days remaining
              </Text>
            </Card.Content>
          </Card>
        )}
      </View>

      <View style={styles.content}>
        <Card style={styles.actionCard}>
          <Card.Content>
            <Title>Sleep Monitoring</Title>
            <Text style={styles.description}>
              {isRecording
                ? 'Recording in progress...'
                : 'Start monitoring your sleep tonight'}
            </Text>
            <Button
              mode="contained"
              style={styles.button}
              onPress={() => console.log('Start monitoring')}
              disabled={isRecording}
            >
              {isRecording ? 'Recording...' : 'Start Sleep Monitoring'}
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Last Night's Summary</Title>
            <Text>No data yet. Start your first session tonight!</Text>
          </Card.Content>
        </Card>

        <Text style={styles.disclaimer}>
          ⚠️ SnoreSense provides wellness insights only. Always consult
          a healthcare professional for medical advice.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    padding: spacing.lg,
    backgroundColor: '#4A90E2',
    paddingTop: spacing.xxl,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    marginBottom: spacing.md,
  },
  trialCard: {
    marginTop: spacing.md,
    backgroundColor: '#7B68EE',
  },
  trialText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  content: {
    padding: spacing.lg,
  },
  actionCard: {
    marginBottom: spacing.lg,
    elevation: 4,
  },
  card: {
    marginBottom: spacing.lg,
  },
  description: {
    marginVertical: spacing.md,
    color: '#7F8C8D',
  },
  button: {
    marginTop: spacing.md,
  },
  disclaimer: {
    marginTop: spacing.lg,
    fontSize: 12,
    textAlign: 'center',
    color: '#7F8C8D',
    fontStyle: 'italic',
  },
});

export default HomeScreen;
