Feature: Withdrawal transaction

  Background:
    Given I navigate to the practice site
    When I login with username "TestersTalk" and password "TestersTalk" and app "Banking"
    Then the Banking landing page should be opened

  Scenario: Withdraw funds via Quick Transactions
    When I click the Quick Transactions link
    Then the Quick Transactions page should be visible
    When I select transaction type "Withdrawal"
    And I enter amount "1000" and description "Withdrawal"
    And I click Submit
    Then the Transaction Confirmation page should be visible
    When I confirm the transaction
    Then the transaction should be successful
    And the transaction amount should be "$1000"
