** Put .csv file and the .do file in the same directory
** To run a line or all the lines at once, select them
** And then click Ctrl + D



* ========================= *
*							*
*		Prepare Data		*
*	  Import CSV File		*
*							*
* =========================	*

// Declare Version
version 17.0
clear all

// Import CSV File
import delimited "rossi.csv", clear


// Check Data Attributes
count
misstable summarize, all
describe
codebook
summarize

// Sample Characteristic
tab fin arrest // The result is represented in slide 69
summ week if arrest == 0


* ------------------------------------- *
*	Declare Survival-Time Data
* ------------------------------------- *

// "week" is Time variable | "failure" is the Event variable 
stset week, failure(arrest == 1)


// Describe the Survival-Time data
stdescribe
sts list


* ------------------------------------- *
*	Non-parametric Survival Analysis
* ------------------------------------- *

// Visualize Kaplan-Meier | Nelson-Aalen estimate
sts graph
sts graph, cumhaz


//  Kaplan-Meier | By Groups
sts graph, by(fin) risktable
sts list, by(fin) at(26 52)

// Nelson-Aalen | By Groups
sts graph, by(fin) cumhaz
sts list, by(fin) at(26 52) cumhaz


// Logrank Test
sts test fin, logrank
display %9.6f chi2tail(1, r(chi2))
