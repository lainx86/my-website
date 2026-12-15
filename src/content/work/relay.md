---
title: Relay
category: Event delivery
order: 1
year: 2026
role: Backend engineering
tools: Go, PostgreSQL, Docker
image: /images/relay.svg
alt: Copper routes connect ivory stations around a globe centred on the Indian Ocean.
summary: A webhook service that keeps a history of every delivery attempt, including the ones that time out.
sample: true
---

## An order goes quiet

A shop has marked an order as paid. The warehouse has no record of it. If the warehouse received the message but its response was lost, sending a second message could put two boxes on the truck.

Relay is a design study for that awkward interval between sending an event and knowing what happened to it. My focus was the contract between the sender, the delivery worker and the person investigating a missing order.

## One event, many attempts

The sender writes the order change and an outgoing event in a single PostgreSQL transaction. A worker claims a batch of events for a short period, sends each one, and records the outcome in a separate table.

Each attempt gets a new number. The event ID stays the same. A warehouse that records that ID alongside its packing request can recognise a second delivery and return the first result.

## Why keep the queue in the database?

Keeping the order and the event together means there is no gap between committing the payment and publishing a message. The cost is more write traffic on the database that serves the shop. I’d measure the age of the oldest pending event alongside checkout latency before introducing a separate broker.

## The test that matters

I’d have a test receiver accept an event, save the packing request and deliberately close the connection before sending a response. After a retry, the expected result is two visible attempts and one packing request. This is a proposed acceptance test for the design.
