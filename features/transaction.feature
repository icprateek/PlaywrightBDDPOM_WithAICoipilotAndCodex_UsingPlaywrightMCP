Feature: Transaction flow

  Background:
    Given the user opens the banking application

  Scenario: End-to-end transaction flow
    Given I navigate to the practice site
    When I login with username "TestersTalk" and password "TestersTalk" and app "Banking"
    Then the Banking landing page should be opened
    When I click the Quick Transactions link
    Then the Quick Transactions page should be visible
    When I enter amount "500" and description "Test transaction"
    And I click Submit
    Then the Transaction Confirmation page should be visible
    When I confirm the transaction
    Then the transaction should be successful
    And the bottom buttons "New Transaction" and "View History" should be visible
