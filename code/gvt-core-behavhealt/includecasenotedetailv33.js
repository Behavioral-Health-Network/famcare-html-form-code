// included script start

// "Generic" functions: the time-related functions in this script were coded to work with a single set of start/end times.
// For task 00E2013102110113850, we had to accommodate three sets of times.  The simplest approach was to create a parallel set of "Generic" functions
// that are coded to work with any of the three sets of times, depending on what parameters values are passed in.
// Unfortunately this results in some duplicate code.  I considered making the non-generic versions call the generic versions, to eliminate duplicate code,
// but that adds a lot of complexity. And Javascript does not support polymorphism, so I had to use different names for the new functions (i.e. add "Generic" to the 
// function names).  Since the time calculations are stable and should not require any more changes, I believe the easiest approach
// for future maintenance is to just have two sets of functions.

    hassubmitted=false;
    firsttimeauto=false;

    function HideOrDisplayField(valueFieldID, displayIfValue, displayFieldID) {
        if (document.forms[0].elements[valueFieldID].value == displayIfValue) {
            document.forms[0].elements[displayFieldID].style.display = "";
        }
        else {
            document.forms[0].elements[displayFieldID].style.display = "none";
        }
    }


    function FutureDate() {

        try {
            var current_date = new Date();
            var comp_date = Date.parse(document.forms[0].NextHomeVisitDate.value);
            if (current_date > comp_date) {
                alert("Please enter a future date for Next Home Visit");
                document.forms[0].NextHomeVisitDate.focus();
            }
        }
        catch (e) { }
        return;
    }



    function NextHomeVisitTimeblur() {
        // in case user enters e.g. "12" instead of "12:00"
        if (document.forms[0].NextHomeVisitTime.value.length < 3 && document.forms[0].NextHomeVisitTime.value != "") {
            document.forms[0].NextHomeVisitTime.value = document.forms[0].NextHomeVisitTime.value + ":00";
        }
    }

    // JS does not support polymorphism, so created separate set of functions
    // See note at top of this script regarding "Generic" functions
    function StartTimeblurGeneric(startTimeFld, endTimeFld, minutesFld, hoursFld) {
        if (lenjis(document.forms[0].elements[startTimeFld].value) < 3 && document.forms[0].elements[startTimeFld].value != "") {
            document.forms[0].elements[startTimeFld].value = document.forms[0].elements[startTimeFld].value + ":00";
        }
        setqtyGeneric(startTimeFld, endTimeFld, minutesFld, hoursFld);
        setrate();
        GetOverlapData();
        return;
    }

    function StartTimeblur() {
        // in case user enters e.g. "12" instead of "12:00"
        if (lenjis(document.forms[0].CONTACTTIME.value) < 3 && document.forms[0].CONTACTTIME.value != "") {
            document.forms[0].CONTACTTIME.value = document.forms[0].CONTACTTIME.value + ":00";
        }
        setqty();
        setrate();
        GetOverlapData();
        return;
    }

    function EndTimeblurGeneric(startTimeFld, endTimeFld, minutesFld, hoursFld) {
        if (lenjis(document.forms[0].elements[endTimeFld].value) < 3 && document.forms[0].elements[endTimeFld].value != "") {
            document.forms[0].elements[endTimeFld].value = document.forms[0].elements[endTimeFld].value + ":00";
        }
        setqtyGeneric(startTimeFld, endTimeFld, minutesFld, hoursFld);
        setrate();
        GetOverlapData();
        return;
    }

    function EndTimeblur() {
        if (lenjis(document.forms[0].EndTime.value) < 3 && document.forms[0].EndTime.value != "") {
            document.forms[0].EndTime.value = document.forms[0].EndTime.value + ":00";
        }
        setqty();
        setrate();
        GetOverlapData();
        return;
    }
    
    function setqtyTotal() {

        tot = countMinutes("CONTACTTIME","EndTime"); 
        try {
           tot += countMinutes("DestinationCONTACTTIME","DestinationEndTime");    
        } catch (e) {}
        try {
           tot += countMinutes("NextDestinationCONTACTTIME","NextDestinationEndTime");    
        } catch (e) {}
        document.forms[0].elements["TotalContactofMinute"].value = (Math.round(tot/15)*15).toString();
        return;
    }
    
    function countMinutes(startTimeFld, endTimeFld) {

        var n1 = parseFloat(NumsOnly(document.forms[0].elements[startTimeFld].value));
        var n2 = parseFloat(NumsOnly(document.forms[0].elements[endTimeFld].value));

        if (isNaN(n1)) { return 0; }
        if (isNaN(n2)) { return 0; }
        // for 12:xx times, subtract 1200 so that the PM adjustment below will work correctly (i.e. 12:01 AM is 00:01)
        if (n1 >= 1200 && n1 < 1300) {
            n1 = n1 - 1200;
        }
        if (n2 >= 1200 && n2 < 1300) {
            n2 = n2 - 1200;
        }

        // add 1200 to PM times, to effectively convert to military time, so that we can do simple math time calculation
        if (rightjis(ucasejis(document.forms[0].elements[startTimeFld].value),2) == 'PM') {
            n1 = n1 + 1200;
        }
        if (rightjis(ucasejis(document.forms[0].elements[endTimeFld].value),2) == 'PM') {
            n2 = n2 + 1200;
        }
       // handle situation in which timespan > 12 hours and both values are AM or both PM (e.g. from 5PM until 1PM the next day)
        if (n1 > n2) {
            n2 = n2 + 2400;
        }

        n3 = Math.floor(n1 / 100);
        min1 = n1 - n3 * 100 + n3 * 60;
        n3 = Math.floor(n2 / 100);
        min2 = n2 - n3 * 100 + n3 * 60;

        qty = (min2 - min1);
        if (qty==0) {qty=1}
        return qty;
    }
    
    function setqtyGeneric(startTimeFld, endTimeFld, minutesFld, hoursFld) {
        n1 = parseFloat(NumsOnly(document.forms[0].elements[startTimeFld].value));
        n2 = parseFloat(NumsOnly(document.forms[0].elements[endTimeFld].value));
        if (isNaN(n1)) { return; }
        if (isNaN(n2)) { return; }
        // for 12:xx times, subtract 1200 so that the PM adjustment below will work correctly (i.e. 12:01 AM is 00:01)
        if (n1 >= 1200 && n1 < 1300) {
            n1 = n1 - 1200;
        }
        if (n2 >= 1200 && n2 < 1300) {
            n2 = n2 - 1200;
        }

        // add 1200 to PM times, to effectively convert to military time, so that we can do simple math time calculation
        if (rightjis(ucasejis(document.forms[0].elements[startTimeFld].value),2) == 'PM') {
            n1 = n1 + 1200;
        }
        if (rightjis(ucasejis(document.forms[0].elements[endTimeFld].value),2) == 'PM') {
            n2 = n2 + 1200;
        }
        // handle situation in which timespan > 12 hours and both values are AM or both PM (e.g. from 5PM until 1PM the next day)
        if (n1 > n2) {
            n2 = n2 + 2400;
        }

        n3 = Math.floor(n1 / 100);
        min1 = n1 - n3 * 100 + n3 * 60;
        n3 = Math.floor(n2 / 100);
        min2 = n2 - n3 * 100 + n3 * 60;

        qty = (min2 - min1);
        if (qty==0) {qty=1}
        document.forms[0].elements[minutesFld].value = (Math.round(qty/15)*15).toString();
        document.forms[0].elements[hoursFld].value = ((Math.round(qty/15)*15) / 60).toString();
// try to calculate quantity.......based on hours...
// check for 15 minute interval below.....
        if (includesvcn57!="" && document.forms[0].QtyToBill.value=="") {document.forms[0].QtyToBill.value=includesvcn57}
        uom=document.getElementById("uomspan").innerHTML;
        tt=instrjis(uom,"Minutes per Unit");
        if (tt!=0) {
            mpu=midjis(uom,tt+18);
            tt=instrjis(mpu,", Minimum ");
            minmpu=midjis(mpu,tt+10);
            mpu=cdbljis(leftjis(mpu,tt-1));
            tt=instrjis(minmpu," minutes");
            minmpu=cdbljis(leftjis(minmpu,tt-1));
            qtytobill=0;
            if (mpu==0) {mpu=60}
            if (minmpu==0) {minmpu=60}
            while (qty>mpu) {
                qtytobill=qtytobill+1;
                qty=qty-mpu;
            }
            if (qty>=minmpu) {qtytobill=qtytobill+1}
            document.forms[0].QtyToBill.value=cstrjis(qtytobill);
        }
        return;
    }

    function setqty() {
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        n1 = parseFloat(NumsOnly(document.forms[0].CONTACTTIME.value));
        n2 = parseFloat(NumsOnly(document.forms[0].EndTime.value));
        if (isNaN(n1)) { return; }
        if (isNaN(n2)) { return; }
        // for 12:xx times, subtract 1200 so that the PM adjustment below will work correctly (i.e. 12:01 AM is 00:01)
        if (n1 >= 1200 && n1 < 1300) {
            n1 = n1 - 1200;
        }
        if (n2 >= 1200 && n2 < 1300) {
            n2 = n2 - 1200;
        }

        // add 1200 to PM times, to effectively convert to military time, so that we can do simple math time calculation
        if (rightjis(ucasejis(document.forms[0].CONTACTTIME.value),2) == 'PM') {
            n1 = n1 + 1200;
        }
        if (rightjis(ucasejis(document.forms[0].EndTime.value),2) == 'PM') {
            n2 = n2 + 1200;
        }
        // handle situation in which timespan > 12 hours and both values are AM or both PM (e.g. from 5PM until 1PM the next day)
        if (n1 > n2) {
            n2 = n2 + 2400;
        }

        n3 = Math.floor(n1 / 100);
        min1 = n1 - n3 * 100 + n3 * 60;
        n3 = Math.floor(n2 / 100);
        min2 = n2 - n3 * 100 + n3 * 60;

        qty = (min2 - min1);
        if (qty==0) {qty=1}
        document.forms[0].TotMinutes.value = qty.toString();
        document.forms[0]._durationHours.value = (qty / 60).toString();
// try to calculate quantity.......based on hours...
// check for 15 minute interval below.....
        if (includesvcn57!="" && document.forms[0].QtyToBill=="") {document.forms[0].QtyToBill.value=includesvcn57}
        uom=document.getElementById("uomspan").innerHTML;
        tt=instrjis(uom,"Minutes per Unit");
        if (tt!=0) {
            mpu=midjis(uom,tt+18);
            tt=instrjis(mpu,", Minimum ");
            minmpu=midjis(mpu,tt+10);
            mpu=cdbljis(leftjis(mpu,tt-1));
            tt=instrjis(minmpu," minutes");
            minmpu=cdbljis(leftjis(minmpu,tt-1));
            qtytobill=0;
            if (mpu==0) {mpu=60}
            if (minmpu==0) {minmpu=60}
            while (qty>mpu) {
                qtytobill=qtytobill+1;
                qty=qty-mpu;
            }
            if (qty>=minmpu) {qtytobill=qtytobill+1}
            document.forms[0].QtyToBill.value=cstrjis(qtytobill);
        }
//        if (leftjis(document.getElementById("uomspan").innerHTML,3)=="15 ") {
//             qty=qty*4;  // take hours and convert...
//             qty=cintjis(qty/60+.5);
//             document.forms[0].QtyToBill.value=qty;
//        } 
        //     CheckProcedure();
        //     CalcUnits();
        return;
    }

    function ExpandText(fldname) {
        var o = document.forms[0].elements[fldname];
        g = parseInt(o.clientHeight / o.rows + .5);
        h = o.scrollHeight;
        h = parseInt(h / g) + 6;
        o.rows = h;
    }

    function ExpandTextPrint(fldname) {
        try {
            var o = document.forms[0].elements[fldname];
            g = parseInt(o.clientHeight / o.rows + .5);
            h = o.scrollHeight;
            h = parseInt(h / g) + 3;
            o.rows = h
        } catch (e) { }
    }

    function CheckNumeric(fldname) {
        var o = document.forms[0].elements[fldname];

        if (isNaN(o.value) && (!o.value == "")) {
            alert("Please enter a numeric value");
            o.focus();
        }
    }


    var supflag = 0;

    var accountflag = 0;


    function NumsOnly(TheTime) {
        functionreturnvalue = null;
        if (lenjis(TheTime) == 0) {
            var functionreturnvalue = "";
            return functionreturnvalue;
        }
        var ReturnTime = "";
        for (var x = 1; x <= lenjis(TheTime); x++) {
            if (numericjis(midjis(TheTime, x, 1))) {
                ReturnTime = ReturnTime + midjis(TheTime, x, 1);
            }
        }
        functionreturnvalue = ReturnTime;
        return functionreturnvalue;
    }

    function newcontact() {
        functionreturnvalue = null;
        var f = document.forms[0];
        var url = "genfunc.exe?FULLFUNCTION^BLANKFORM|FORMNAME(RelationshipsMaster_Client)|SESSIONID("+includesvcn2+")|CLIENTNUMBER("+includesvcn1+")^";
        openhyperlink(url);
        //        document.location=url
        return functionreturnvalue;
    }

    function ResetContactList() {
        functionreturnvalue = null;
        var sql = "SELECT [Number], [CLIENT].LASTName & ', ' & [CLIENT].FIRSTName & '  (' & RelationType & ')' FROM Relationship Inner Join [CLIENT] on Relationship.Number=[CLIENT].ClientNumber WHERE RelationshipStatus = 'Active' and Relationship.DocrevNo=' 0 ' and [CLIENT].DOCREVNO=' 0 ' AND Relationship.CLIENTNUMBER='"+includesvcn1+"' ORDER BY [CLIENT].LASTName,[CLIENT].FIRSTName";
        sql = escape(sql);
        var fullhlink = "genfunc.exe?FULLFUNCTION^PULLDATA|JAVASCRIPT(MULTIARRAY)|IDENTIFIER(P)|ERROR(SUPPRESS)|SQL(" + sql + ")|SESSIONID("+includesvcn2+")|POPULATEFUNCTION(RebuildContactList)|SUBMITTIME(" + rightjis(cstrjis(Date()), 5) + ")^";
    //don't perform if we are coming passed from the scheduler
        if (includesvcn57=="") {parent.fvalidate.location = fullhlink}
        return functionreturnvalue;
    }

    function RebuildContactList(numelementsper, totalelements, identifier, results) {
        functionreturnvalue = null;
        var Ctrl = document.getElementById("_ContactName");
        Ctrl.length = 1;
        Ctrl.length = totalelements + 1;
        Ctrl.options[0].text = "(Please select)";
        if (totalelements > 0) {
            for (var x = 1; x <= totalelements; x++) {
                Ctrl.options[x].value = results[x][1];
                Ctrl.options[x].text = results[x][2];
            }
        }
        setmultiselect("ContactName");
        return functionreturnvalue;
    }

    function deleteit() {
        functionreturnvalue = null;
        var f = document.forms[0];
        if (""+includesvcn3+"" == "") {
            alert("Just click the X in the upper right hand corner to delete this.");
            return functionreturnvalue;
        }
        if (includesvcn43!="") {
            alert("There is an invoice associated with this Case Note. It cannot be deleted.");
            return;
        }
        // check msgbox (yes/no) to confirm (ok/cancel) wording
        var msgtemp = confirm("Are you sure you want to delete this record?");
        if (msgtemp) { gg = 1 } else { gg = 7 }
        if (gg == 7) {
            return functionreturnvalue;
        }
        document.forms[0].FUNCTION.value = "DELETEDATA";
        document.forms[0].submit();
        return functionreturnvalue;
    }

    function scheduleit() {
        functionreturnvalue = null;
        document.forms[0].FUNCTION.value = "AUTOSCHEDULE";
        document.forms[0].target = "_blank";
        document.forms[0].submit();
        return functionreturnvalue;
    }

    function GetOverlapData() {
        functionreturnvalue = null;
        var f = document.forms[0];
        if (f.ContactDate.value != "" && f.CONTACTTIME.value != "" && f.EndTime.value != "" && f.Server.value != "") {
            var sql = "SELECT Q_CaseNoteDetail.ContactDate, Q_CaseNoteDetail.ContactTime, Q_CaseNoteDetail.StartTimeAMPM, Q_CaseNoteDetail.EndTime, Q_CaseNoteDetail.EndTimeAMPM, Q_CaseNoteDetail.Server, Q_ClientTable.LastName & ', ' & Q_ClientTable.FirstName From Q_CaseNoteDetail Inner Join Q_ClientTable on Q_CaseNoteDetail.ClientNumber=Q_ClientTable.ClientNumber Where Q_CaseNoteDetail.ContactDate = '" + f.ContactDate.value + "' And ContactTime<>'' and EndTime<>'' And Q_CaseNoteDetail.DocSerNo<>'"+includesvcn5+"' And Q_CaseNoteDetail.Server='" + f.Server.value + "'";
            sql = escape(sql);
            var fullhlink = "genfunc.exe?FULLFUNCTION^PULLDATA|JAVASCRIPT(MULTIARRAY)|IDENTIFIER(P)|ERROR(SUPPRESS)|SQL(" + sql + ")|SESSIONID("+includesvcn2+")|POPULATEFUNCTION(PopOverlapData)|SUBMITTIME(" + rightjis(cstrjis(Date()), 5) + ")^";
        //don't perform if we are coming passed from the scheduler
            if (includesvcn57=="") {parent.fvalidate.location = fullhlink}
        }
        return functionreturnvalue;
    }

    function PopOverlapData(numelementsper, totalelements, identifier, results) {
        functionreturnvalue = null;
        var y = 0;
        if (totalelements > 0) {
            NumOverLapData = totalelements;
            OverLapData = new Array(totalelements);
            for (var xgvt = 1; xgvt <= totalelements; xgvt++) {
                OverLapData[xgvt] = new Array(7);
            }
            for (var x = 1; x <= totalelements; x++) {
                for (var yy = 1; yy <= 7; yy++) {
                    OverLapData[x][yy] = results[x][yy];
                }
            }
        } else {
            NumOverLapData = 0;
            OverLapData = new Array(1);
            for (var xgvt = 1; xgvt <= 1; xgvt++) {
                OverLapData[xgvt] = new Array(7);
            }
            for (var yy = 1; yy <= 7; yy++) {
                OverLapData[1][yy] = "";
            }
        }
        return functionreturnvalue;
    }

    function unlockit() {
         gg=confirm("This will back out billing and unlock the casenote but not delete it.  If you with to totally delete it, proceed and then reopen and click on Delete.  Do you want to proceed?");
         if (!gg) {return}
         f=document.forms[0];
	f.CWLockedBy.value = "";
	f.CWLocked.value = "";
	f.CWLockedDate.value = "";
	f.CWLockedTime.value = "";
	f.SUPLockedBy.value = "";
	f.SUPLocked.value = "";
	f.SUPLockedDate.value = "";
	f.SUPLockedTime.value = "";
	f._REJECTINVOICE.value="YES";
	document.getElementById("savewaitspan").style.display="";
	f.submit();
    }

function submititstayopen() {
	functionreturnvalue = null;
	var f = document.forms[0];
          if (f.SIGNATURE.value=="" && includesvcn57!="") {
              if (!confirm("There is an invoice associated with this Case Note. It cannot be deleted.")) {return}
          }
          if (needbilling && f._AUTOINVOICE.checked==false && includesvcn43!="") {
                gg=confirm("Please note:  At least one billing element has been changed and this casenote has been invoiced.  Do you want to proceed without checking the Rebill/Adjust checkbox?");
                if (!gg) {return}
          }
  // only auto check if not been invoiced before
          if (includesvcn47=="YES" && includesvcn43=="") {
             if (f.SIGNATURE.value=="") {f._AUTOINVOICE.checked=false} else {f._AUTOINVOICE.checked=true}
          }
          if (includesvcn47=="YES" && includesvcn43!="" && f._AUTOINVOICE.checked && f.SIGNATURE.value=="") {
             alert("If you intend to rebill this casenote, then you must sign it (this is because your system is set to bill on initial signature)");
             return;
          }
	if (""+includesvcn7+"" == "1") {
		alert("For edited records, you must use the Save/Close button");
		return functionreturnvalue;
	}
// following is hook for custom validation
          var msg="";
          try {msg=additionalvalidation()} catch(e) {}
          if (msg!="") {alert(msg); return}
	if (f.ApptMissed.checked && f.MissedReason.value == "") {
		alert("You must select a Reason Missed when Appointment Missed.");
		return functionreturnvalue;
	}
	var NoteDate = f.ContactDate.value;
	if (datejis(NoteDate)) {
		if (cdatejis(NoteDate) > Date()) {
			alert("The Contact Date Cannot Be a Future Date.");
			f.ContactDate.focus();
			return functionreturnvalue;
		}
	} else {
		alert("Please Enter a Valid Date.");
		f.ContactDate.focus();
		return functionreturnvalue;
	}
          if (f.SERVICEDATE.value!="" && !datejis(f.SERVICEDATE.value)) {
              alert("The Invoice posting date is invalid."); f.SERVICEDATE.focus(); return;
          }

	var ClearPassword = false;
	var BadSaveMsg = "";
	var UseBilling = new String(""+includesvcn8+"");
	UseBilling = UseBilling.toUpperCase();
	if(UseBilling == "YES") {
		//****Start of Code if BillingModule = "YES"
		if(!f.R1Billable[0].checked && !f.R1Billable[1].checked) {
			alert("Please Indicate whether this Case Note is Billable or Not.")
			return functionreturnvalue;
		}
		if (f.Server.value == "") {
			ClearPassword = true;
			BadSaveMsg = "Service Provided By was not specified.";
		}
		if (f.ProcedureCode.value == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Procedure Code Not Selected.";
		}
		if (f.FUNDINGSOURCE.value == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Funding Source Not Selected.";
		}
		if (f.CONTACTTIME.value == "" || f.EndTime.value == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Start or Stop Time Not Entered.";
		} else {
			if (!datejis("1/1/2000 " + f.CONTACTTIME.value) || !datejis("1/1/2000 " + f.EndTime.value)) {
				ClearPassword = true;
				if (BadSaveMsg != "") {
					BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
				}
				BadSaveMsg = BadSaveMsg + "Start or Stop Time Invalid.";
			}
		}
		if ((f.Mileage.value != "" && f.Mileage.value != "0") && f.SIGNATURE.value != "") {
			if (f.ProcedureMileage.value == "") {
				// check msgbox (yes/no) to confirm (ok/cancel) wording
				var msgtemp = confirm("The Case Note Cannot Be Locked Unless a Mileage Code is Selected.  Proceed with Save without Signing?");
				if (msgtemp) { mi = 1 } else { mi = 7 }
				if (mi == 7) {
					f.ProcedureMileage.focus();
					return functionreturnvalue;
				} else {
					f.SIGNATURE.value = "";
				}
			}
		}
		var msg = "";
		msg = validatebilling();
		if (msg != "") {
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10) + msg;
			} else {
				BadSaveMsg = msg;
				ClearPassword = true;
			}
		}

//This section Remmed out until someone needs to check overlaps
//        if (NumOverLapData > 0 && f.CONTACTTIME.value != "" && f.EndTime.value != "") {
//            var TheSTime = cdatejis(f.CONTACTTIME.value + " " + f.StartTimeAMPM.value);
//            var TheETime = cdatejis(f.EndTime.value + " " + f.EndTimeAMPM.value);
//            for (var ti = 1; ti <= NumOverLapData; ti++) {
//                if (datejis(OverLapData[ti][2] + OverLapData[ti][3]) && datejis(OverLapData[ti][4] + OverLapData[ti][5])) {
//                    if (cdatejis(OverLapData[ti][2] + OverLapData[ti][3]) < TheETime && cdatejis(OverLapData[ti][4] + OverLapData[ti][5]) > TheSTime) {
//                        if (BadSaveMsg != "") {
//                            BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
//                        }
//                        ClearPassword = true;
//                       BadSaveMsg = BadSaveMsg + "Case Note With Overlapping Date and Times - " + cstrjis(OverLapData[ti][2] + OverLapData[ti][3]) + " to " + cstrjis(OverLapData[ti][4] + OverLapData[ti][5]) + " for Client: " + OverLapData[ti][7];
//                    }
//                    //                       'Else
//                    //                               '   msgbox "#" + OverLapData(ti,2) + "^" + OverLapData(ti,3) + "^" + OverLapData(ti,4) + "^" + OverLapData(ti,5) + "#"
//                }
//            }
//        }


		if (ClearPassword && f.SIGNATURE.value != "" && f.R1Billable[0].checked) {
			// check msgbox (yes/no) to confirm (ok/cancel) wording
			var msgtemp = confirm("This Note Cannot Be Submitted For Supervisor Review, and Will Not Be Locked For the Following Reasons:\n" + BadSaveMsg + "\nProceed with save?");
			if (msgtemp) { CanSave = 1 } else { CanSave = 7 }
			if (CanSave == 7) {
				return functionreturnvalue;
			} else {
				f.SIGNATURE.value = "";
			}
		}


	}  //End of Code if BillingModule = "YES"

	f.CONFIRMSCREEN.value = "SaveConfirmContinue";
	f.FUNCTION.value = "SAVE";
	f.target = "fvalidate";
	savemultiselect("ContactName", "ContactNames");
	savemultiselect("CASENOTETYPE", "CASENOTETYPES");
	savemultiselect("LIFESKILL", "LIFESKILLS");
	if (f.SIGNATURE.value != "") {
		if (""+includesvcn9+"" == "") {
			f.CWLockedBy.value = ""+includesvcn10+"";
			f.CWLocked.value = "Yes";
			f.CWLockedDate.value = ""+includesvcn11+"";
			f.CWLockedTime.value = ""+includesvcn12+"";
		} else {
			if (""+includesvcn9+"" == "Yes" && supflag) {
				f.SUPLockedBy.value = ""+includesvcn10+"";
				f.SUPLocked.value = "Yes";
				f.SUPLockedDate.value = ""+includesvcn11+"";
				f.SUPLockedTime.value = ""+includesvcn12+"";
			}
		}
	}
	if (f.NOTIFYOther.checked && f.OtherMailAddress.value == "") {
		f.NOTIFYOther.checked = false;
	}

          if (f._AUTOINVOICE.checked) {
            postdate="||DATE||";
            if (f.SERVICEDATE.value!="") {postdate=f.SERVICEDATE.value}
            if (cdatejis(postdate)<cdatejis(includesvcn55) || cdatejis(postdate)>cdatejis(includesvcn56)) {
               alert("The posting date "+postdate+" is outside of the accounting allowable period of "+includesvcn55+" to "+includesvcn56);
               return;
            }
          }

	f.SupervisorComments.disabled = false;
	SaveForPrint();
	buildhtml();

	var t = new String(f._RENDEREDHTML.value);
	var tts = t.indexOf("BEGINOFPRINT")+15;
	var tte = t.indexOf("ENDOFPRINT")-5;

	t = t.substr(tts,tte-tts);

	var tUP = new String(t);
	tUP = tUP.toUpperCase();
	tts = tUP.indexOf("CLICK HERE TO ADD SOMEONE TO THE LIST");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+37);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(150 CHARACTER LIMIT)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+21);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+23);
	}


	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(CTRL + CLICK TO SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+39);
	}

	var tx="<ht"+"ml>\n\n<he"+"ad>\n\n";
	tx=tx+"<style media=\"all\" type=\"text/css\">@import \"../css/allprint.css\";</style>\n";
	tx=tx+"</head>\n<bo"+"dy>\n";
	tx=tx+"<form>" + t + "</form>\n</bo"+"dy>\n";
	tx=tx+"</ht"+"ml>\n";
	f._RENDEREDHTML.value = tx;


	document.getElementById("savewaitspan").style.display="";
	f.submit();
	return functionreturnvalue;
}

function ReturnFunction() {
          alert("Form has been saved");
	functionreturnvalue = null;
	//       'parent.window.opener.location.reload(true)
	//       'parent.window.reload(true)
	return functionreturnvalue;
}

function SaveForPrint() {
        functionreturnvalue = null;
        var f = document.forms[0];
        ExpandTextPrint("MissedDetails");
        ExpandTextPrint("Remarks");
        ExpandTextPrint("ChildFunctioning");
        ExpandTextPrint("AdultFunctioning");
        ExpandTextPrint("ParentingPractices");
        ExpandTextPrint("ParentingDiscPractices");
        var IsChecked = f.LifeSkillsAddressed.checked;
        if (IsChecked) {
            document.getElementById("LifeSkillsPrint").innerHTML = "<br>" + document.forms[0].LIFESKILLS.value;
       //   document.getElementById("LifeSkillsPrint2").innerHTML = "";
            document.getElementById("_LIFESKILL").style.display = "none";
        }
        document.getElementById("ContactNamePrint").innerHTML = document.forms[0].ContactNames.value;
        document.getElementById("NoteStatusSection").style.display = "none";
        document.getElementById("spangvtpagehelp").style.display = "none";
        document.getElementById("EmployeePayRows1").style.display = "none";
        document.getElementById("EmployeePayRows2").style.display = "none";
        document.getElementById("pagefootersection").style.display = "none";
        document.getElementById("footer").style.display = "none";
        document.getElementById("LifeSkillsRow").style.display = "none";
        document.getElementById("ImportantHistory").style.display = "none";
        //        document.getelementbyid("PrivateNoteSection").innerHTML = ""

        document.getElementById("PrivateNoteSection").style.display = "none";
        document.getElementById("extpulldataform").innerHTML = "";
        //document.getElementById("Page1").style.display = "";
        //document.getElementById("Page2").style.display = "";
        //document.getElementById("Page3").style.display = "";
        var f = document.forms[0];
        for (var x = 0; x <= f.elements.length - 1; x++) {
            if (f.elements[x].type == "button") {
                f.elements[x].style.display = "none";
            }
        }
        for (var x = 0; x <= document.getElementsByTagName("*").length - 1; x++) {
            var src = "";
            try {
                src = ucasejis(document.getElementsByTagName("*")[x].src);
                if (instrjis(src, "EXPANDBUTTON.JPG") != 0 || instrjis(src, "IMG.JPG") != 0 || instrjis(src, "SPELLCHECK.JPG") != 0) {
                    document.getElementsByTagName("*")[x].style.display = "none";
                }
            } catch (e) { }
        }
        var ml = document.getElementById("SummationFLBodyTimeLog").innerHTML;
        var ts = instrjis(ucasejis(ml), "<DIV ") - 1;
        var te = instrjis(ucasejis(ml), "</DIV>") + 6;
        ml = leftjis(ml, ts) + "" + midjis(ml, te);
        ts = instrjis(ucasejis(ml), "<TH ") - 1;
        te = instrjis(ucasejis(ml), "</TH>") + 5;
        ml = leftjis(ml, ts) + "" + midjis(ml, te);
        ts = instrjis(ucasejis(ml), "<TD") - 1;
        te = instrjis(ucasejis(ml), "</TD>") + 5;
        ml = leftjis(ml, ts) + "" + midjis(ml, te);
        document.getElementById("SummationFLBodyTimeLog").innerHTML = ml;



        if (document.getElementById("_gvtMileageLog").style.display == "") {
            var ms = document.getElementById("SummationFLBodyMileage").innerHTML;
            ts = instrjis(ucasejis(ms), "<DIV ") - 1;
            te = instrjis(ucasejis(ms), "</DIV>") + 4;
            ms = leftjis(ms, ts) + "" + midjis(ms, te);
            ts = instrjis(ucasejis(ms), "<TH ") - 1;
            te = instrjis(ucasejis(ms), "</TH>") + 5;
            ms = leftjis(ms, ts) + "" + midjis(ms, te);
            ts = instrjis(ucasejis(ms), "<TD ") - 1;
            te = instrjis(ucasejis(ms), "</TD>") + 5;
            ms = leftjis(ms, ts) + "" + midjis(ms, te);
            while (instrjis(ucasejis(ms), "<TD CLASS=COLACTION") > 0) {
                ts = instrjis(ucasejis(ms), "<TD CLASS=COLACTION") - 1;
                var lms = leftjis(ms, ts);
                var rms = midjis(ms, ts);
                te = instrjis(ucasejis(rms), "</TD>") + 5;
                ms = lms + "" + midjis(rms, te);
            }
            document.getElementById("MileageForPrint").innerHTML = ms;
            //                'document.getElementById("SummationFLBodyMileage").innerHTML
            document.getElementById("MileageSection1").style.display = "none";
            document.getElementById("MileageForPrintSection").style.display = "";
        }
        if (document.forms[0].ContactNames.value != "(Please select)") {
            document.getElementById("ContactNamePrint").innerHTML = document.forms[0].ContactNames.value;
        } else {
            document.getElementById("ContactNamePrint").innerHTML = "None Selected";
        }
        return functionreturnvalue;
}


    function closeit() {
        functionreturnvalue = null;
        //      parent.window.opener.location.reload(true)
        parent.window.opener.refreshsummation(document.forms[0].SUMMATION.value);
        parent.window.close();
        return functionreturnvalue;
    }

function submitit() {
	functionreturnvalue = null;
          if (hassubmitted) {alert("Previously submitted...ignoring"); return}
	var f = document.forms[0];
   //       alert(needbilling);
   //       alert(f._AUTOINVOICE.checked);
   //       alert(includesvcn43);
          if (needbilling && f._AUTOINVOICE.checked==false && includesvcn43!="") {
                gg=confirm("Please note:  At least one billing element has been changed and this casenote has been invoiced.  Do you want to proceed without checking the Rebill/Adjust checkbox?");
                if (!gg) {return}
          }
          if (f.SIGNATURE.value=="" && includesvcn57!="") {
              if (!confirm("There is an invoice associated with this Case Note. It cannot be deleted")) {return}
          }
          if (includesvcn47=="YES" && includesvcn43=="") {
             if (f.SIGNATURE.value!="") {f._AUTOINVOICE.checked=true}
          }
          if (includesvcn47=="YES" && includesvcn43!="" && f._AUTOINVOICE.checked && f.SIGNATURE.value=="") {
             alert("If you intend to rebill this casenote, then you must sign it (this is because your system is set to bill on initial signature)");
             return;
          }
    // following checks for accounting flag & make sure already locked...
          if (includesvcn49=="YES" && includesvcn9!="") {
             if (f.SIGNATURE.value!="") {f._AUTOINVOICE.checked=true}
          }

// following is hook for custom validation
          var msg="";
          try {msg=additionalvalidation()} catch(e) {}
          if (msg!="") {alert(msg); return}

	if (f.ApptMissed.checked && f.MissedReason.value == "") {
		alert("You must select a Reason Missed when Appointment Missed.");
		return functionreturnvalue;
	}
	var NoteDate = f.ContactDate.value;
	if (datejis(NoteDate)) {
		if (cdatejis(NoteDate) > Date()) {
			alert("The Contact Date Cannot Be a Future Date.");
			f.ContactDate.focus();
			return functionreturnvalue;
		}
	} else {
		alert("Please Enter a Valid Date.");
		f.ContactDate.focus();
		return functionreturnvalue;
	}
          if (f.SERVICEDATE.value!="" && !datejis(f.SERVICEDATE.value)) {
              alert("The Invoice posting date is invalid."); f.SERVICEDATE.focus(); return;
          }


	var ClearPassword = false;
	var BadSaveMsg = "";
	var UseBilling = new String(""+includesvcn8+"");
	UseBilling = UseBilling.toUpperCase();
	if(UseBilling == "YES") {
		//****Start of Code if BillingModule = "YES"
		if(!f.R1Billable[0].checked && !f.R1Billable[1].checked) {
			alert("Please Indicate whether this Case Note is Billable or Not.")
			return functionreturnvalue;
		}
		if (f.Server.value == "" && document.getElementById("_gvtServer").style.display == "") {
			ClearPassword = true;
			BadSaveMsg = "Service Provided By was not specified.";
		}
		if ((f.QtyToBill.value == "" || f.QtyToBill.value == "0") && document.getElementById("_gvtQtyToBill").style.display == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Quantity To Bill Cannot Be 0.";
		}
		if (f.FUNDINGSOURCE.value == "" && document.getElementById("_gvtInsurance").style.display == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Funding Source Not Selected.";
		}
		if (f.ProcedureCode.value == "" && document.getElementById("_gvtProcedureCode").style.display == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Procedure Code Not Selected.";
		}
		if ((f.CONTACTTIME.value == "" || f.EndTime.value == "") && document.getElementById("_gvtCONTACTTIME").style.display == "") {
			ClearPassword = true;
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
			}
			BadSaveMsg = BadSaveMsg + "Start or Stop Time Not Entered.";
		} else {
			if ((!datejis("1/1/2000 " + f.CONTACTTIME.value) || !datejis("1/1/2000 " + f.EndTime.value)) && document.getElementById("_gvtCONTACTTIME").style.display == "") {
				ClearPassword = true;
				if (BadSaveMsg != "") {
					BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
				}
				BadSaveMsg = BadSaveMsg + "Start or Stop Time Invalid.";
			}
		}

		if (f.Mileage.value != "" && f.Mileage.value != "0" && f.SIGNATURE.value != "" && document.getElementById("_gvtMileage").style.display == "") {
			if (f.ProcedureMileage.value == "" && document.getElementById("_gvtProcedureMileage").style.display == "") {
				// check msgbox (yes/no) to confirm (ok/cancel) wording
				var msgtemp = confirm("The Case Note Cannot Be Locked Unless a Mileage Code is Selected.  Proceed with Save without Signing?");
				if (msgtemp) { mi = 1 } else { mi = 7 }
				if (mi == 7) {
					f.ProcedureMileage.focus();
					return functionreturnvalue;
				} else {
					f.SIGNATURE.value = "";
				}
			}
		}
		msg = validatebilling();
		if (msg != "") {
			if (BadSaveMsg != "") {
				BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10) + msg;
				ClearPassword = true;
			} else {
				BadSaveMsg = msg;
				ClearPassword = true;
			}
		}
          // check if in accounting group prompt for override only if msg not blank....
          if (msg!="" && accountflag==1) {
             gg=confirm("Note:  This casenote does not meet the authorization limit check.  However, since you are in the accounting group you can override this.  Do you want to proceed to save this casenote?");
             if (!gg) {return}
             msg="";
             ClearPassword=false;
          }

// if writeoff amount is not zero, make sure reason is selected...
          clientwoff=0;
          try {clientwoff=cdbljis(f.CLIENTWRITEOFF.value);} catch(e) {}
          if (!numericjis(clientwoff)) {clientwoff=0}
          if (clientwoff) {
              if (f.CLIENTWRITEOFFCODE.value=="") {
                   alert("You cannot specify a writeoff amount without selecting the reason (first copay)");
                   return;
              }
          }

          clientwoff2=0;
          try {clientwoff2=cdbljis(f.CLIENTWRITEOFF2.value);} catch(e) {}
          if (!numericjis(clientwoff2)) {clientwoff2=0}
          if (clientwoff2) {
              if (f.CLIENTWRITEOFFCODE2.value=="") {
                   alert("You cannot specify a writeoff amount without selecting the reason (second copay)");
                   return;
              }
          }

          insurancewriteoff=0;
          try {insurancewriteoff=cdbljis(f.INSURACNEWRITEOFF.value);} catch(e) {}
          if (!numericjis(insurancewriteoff)) {insurancewriteoff=0}
          if (insurancewriteoff) {
              if (f.INSURANCEWRITEOFFCODE.value=="") {
                   alert("You cannot specify a writeoff amount without selecting the reason (primary payor)");
                   return;
              }
          }

          

//This section Remmed out until someone needs to check overlaps
//        if (NumOverLapData > 0 && f.CONTACTTIME.value != "" && f.EndTime.value != "") {
//            var TheSTime = cdatejis(f.CONTACTTIME.value + " " + f.StartTimeAMPM.value);
//            var TheETime = cdatejis(f.EndTime.value + " " + f.EndTimeAMPM.value);
//            for (var ti = 1; ti <= NumOverLapData; ti++) {
//                if (datejis(OverLapData[ti][2] + OverLapData[ti][3]) && datejis(OverLapData[ti][4] + OverLapData[ti][5])) {
//                    if (cdatejis(OverLapData[ti][2] + OverLapData[ti][3]) < TheETime && cdatejis(OverLapData[ti][4] + OverLapData[ti][5]) > TheSTime) {
//                        if (BadSaveMsg != "") {
//                            BadSaveMsg = BadSaveMsg + chrjis(13) + chrjis(10);
//                        }
//                        ClearPassword = true;
//                        BadSaveMsg = BadSaveMsg + "Case Note With Overlapping Date and Times - " + cstrjis(OverLapData[ti][2] + OverLapData[ti][3]) + " to " + cstrjis(OverLapData[ti][4] + OverLapData[ti][5]) + " for Client: " + OverLapData[ti][7];
//                    }
//                    //                       'Else
//                    //                               '   msgbox "#" + OverLapData(ti,2) + "^" + OverLapData(ti,3) + "^" + OverLapData(ti,4) + "^" + OverLapData(ti,5) + "#"
//                }
//            }
//        }


		if (ClearPassword && f.SIGNATURE.value != "" && f.R1Billable[0].checked) {
			// check msgbox (yes/no) to confirm (ok/cancel) wording
			var msgtemp = confirm("This Note Cannot Be Submitted For Supervisor Review, and Will Not Be Locked For the Following Reasons:\n" + BadSaveMsg + "\nProceed with save?");
			if (msgtemp) { CanSave = 1 } else { CanSave = 7 }
			if (CanSave == 7) {
				return functionreturnvalue;
			} else {
				f.SIGNATURE.value = "";
			}
		}
		if (f.elements["_AUTOINVOICE"].checked && f.elements["_SUPREJECT"].checked && f.R1Billable[0].checked) {
			alert("When rejecting a casenote, do not sign it.  Please remove the signature and try again.");
			return functionreturnvalue;
		}
		if (ClearPassword && document.getElementById("_AUTOINVOICE").checked && f.R1Billable[0].checked) {
			// check msgbox (yes/no) to confirm (ok/cancel) wording
			var msgtemp = confirm("This Note Cannot Be Submitted For Invoicing For the Following Reasons:");
			if (msgtemp) { CanSave = 1 } else { CanSave = 7 }
			if (CanSave == 7) {
				return functionreturnvalue;
			} else {
				document.getElementById("_AUTOINVOICE").checked = false;
			}
		}
	}

        if (f.NOTIFYOther.checked && f.OtherMailAddress.value == "") {
            f.NOTIFYOther.checked = false;
        }


        document.forms[0].FUNCTION.value = "SAVE";
        document.forms[0].target = "fvalidate";
        document.forms[0].CONFIRMSCREEN.value = "saveconfirmrefreshsummary";

        if (includesvcn50!="") {f.CONFIRMSCREEN.value="SAVECONFIRMCASENOTEREVIEW"; f.target=""}

        if (!ResetAfterSave) {
            savemultiselect("ContactName", "ContactNames");
            savemultiselect("CASENOTETYPE", "CASENOTETYPES");
            savemultiselect("LIFESKILL", "LIFESKILLS");
        } else {

	SaveForPrint();
	buildhtml();

	var t = new String(f._RENDEREDHTML.value);
	var tts = t.indexOf("BEGINOFPRINT")+15;
	var tte = t.indexOf("ENDOFPRINT")-5;

	t = t.substr(tts,tte-tts);

	var tUP = new String(t);
	tUP = tUP.toUpperCase();
	tts = tUP.indexOf("CLICK HERE TO ADD SOMEONE TO THE LIST");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+37);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(150 CHARACTER LIMIT)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+21);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+23);
	}


	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(CTRL + CLICK TO SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+39);
	}

	var tx="<ht"+"ml>\n\n<he"+"ad>\n\n";
	tx=tx+"<style media=\"all\" type=\"text/css\">@import \"../css/allprint.css\";</style>\n";
	tx=tx+"</head>\n<bo"+"dy>\n";
	tx=tx+"<form>" + t + "</form>\n</bo"+"dy>\n";
	tx=tx+"</ht"+"ml>\n";
	f._RENDEREDHTML.value = tx;

            document.getElementById("savewaitspan").style.display="";
            hassubmitted=true;
            document.forms[0].submit();
            return functionreturnvalue;
        }
        if (""+includesvcn9+"" == "Yes" && ""+includesvcn13+"" == "Yes" && accountflag == 0) {
            alert("Cannot save this form because is has been locked by the supervisor.  Only accounting can save the form at this time");
            return functionreturnvalue;
        }
        if (document.getElementById("SIGNATURE").value != "") {
            if (""+includesvcn9+"" == "") {
                document.getElementById("CWLockedBy").value = ""+includesvcn10+"";
                document.getElementById("CWLocked").value = "Yes";
                document.getElementById("CWLockedDate").value = ""+includesvcn11+"";
                document.getElementById("CWLockedTime").value = ""+includesvcn12+"";
            } else {
                if (""+includesvcn9+"" == "Yes" && supflag) {
                    document.getElementById("SUPLockedBy").value = ""+includesvcn10+"";
                    document.getElementById("SUPLocked").value = "Yes";
                    document.getElementById("SUPLockedDate").value = ""+includesvcn11+"";
                    document.getElementById("SUPLockedTime").value = ""+includesvcn12+"";
                }
            }
        }
        if (f.REJECT.checked) {
            f.CWLockedBy.value = "";
            f.CWLocked.value = "";
            f.CWLockedDate.value = "";
            f.CWLockedTime.value = "";
            f.SUPLockedBy.value = "";
            f.SUPLocked.value = "";
            f.SUPLockedDate.value = "";
            f.SUPLockedTime.value = "";
            f.CWRejectDate.value = ""+includesvcn11+"";
            f.CWRejectTime.value = ""+includesvcn12+"";
        }

        if (f.elements["_SUPREJECT"].checked) {
            f.SUPLockedBy.value = "";
            f.SUPLocked.value = "";
            f.SUPLockedDate.value = "";
            f.CWRejectDate.value = ""+includesvcn11+"";
            f.CWRejectTime.value = ""+includesvcn12+"";
        }

        if (f._AUTOINVOICE.checked) {
            postdate="||DATE||";
            if (f.SERVICEDATE.value!="") {postdate=f.SERVICEDATE.value}
            if (cdatejis(postdate)<cdatejis(includesvcn55) || cdatejis(postdate)>cdatejis(includesvcn56)) {
               alert("The posting date "+postdate+" is outside of the accounting allowable period of "+includesvcn55+" to "+includesvcn56);
               return;
            }
        }

        document.getElementById("SupervisorComments").disabled = false;
        SaveForPrint();
	buildhtml();

	var t = new String(f._RENDEREDHTML.value);
	var tts = t.indexOf("BEGINOFPRINT")+15;
	var tte = t.indexOf("ENDOFPRINT")-5;

	t = t.substr(tts,tte-tts);

	var tUP = new String(t);
	tUP = tUP.toUpperCase();
	tts = tUP.indexOf("CLICK HERE TO ADD SOMEONE TO THE LIST");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+37);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(150 CHARACTER LIMIT)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+21);
	}

	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+23);
	}


	tUP = String(t.toUpperCase());
	tts = tUP.indexOf("(CTRL + CLICK TO SELECT ALL THAT APPLY)");
	if(tts >= 0){
		t = t.substr(0,tts) + t.substr(tts+39);
	}

	var tx="<ht"+"ml>\n\n<he"+"ad>\n\n";
	tx=tx+"<style media=\"all\" type=\"text/css\">@import \"../css/allprint.css\";</style>\n";
	tx=tx+"</head>\n<bo"+"dy>\n";
	tx=tx+"<form>" + t + "</form>\n</bo"+"dy>\n";
	tx=tx+"</ht"+"ml>\n";
	f._RENDEREDHTML.value = tx;
        document.getElementById("savewaitspan").style.display="";
        document.forms[0].submit();
        hassubmitted=true;
        return functionreturnvalue;
    }

    function setmultiselectOLD(fldname) {
        functionreturnvalue = null;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            return functionreturnvalue;
        }
        var h = document.forms[0].elements[fldname].value + ",z";
        var f2 = document.forms[0].elements["_" + fldname];
        var C = 0;
        while (h != "z") {
            var tt = instrjis(h, ",");
            var scode = leftjis(h, tt - 1);
            h = midjis(h, tt + 1);
            if (scode != "") {
                for (var x = 0; x <= f2.length - 1; x++) {
                    if (f2.options[x].value == scode) {
                        f2.options[x].selected = true;
                        C = C + 1;
                    }
                }
            }
        }
        f2.options[0].selected = false;
        return functionreturnvalue;
        return functionreturnvalue;
    }

    function setList(FieldName) {
        functionreturnvalue = null;
        var f1 = document.forms[0].elements["_" + FieldName];
        var f2 = document.forms[0].elements[FieldName];
        var C = 0;
        for (var g = 0; g <= f1.length - 1; g++) {
            if (f1.options[g].selected == true) {
                C = C + 1;
            }
        }
        if (f1.options[0].selected == true || C == 0) {
            for (var z = 0; z <= f1.length - 1; z++) {
                f1.options[z].selected = false;
            }
            f2.value = "";
            if (FieldName == "ContactName") {
                document.getElementById(FieldName + "List").innerHTML = "";
            }
            return functionreturnvalue;
        }
        C = 0;
        var D = -1;
        var y = 0;
        for (var yy = 1; yy <= f1.length - 1; yy++) {
            if (f1.options[yy].selected == true) {
                D = yy;
                C = C + 1;
            }
        }
        if (C > 0) {
            for (var z = 0; z <= f1.length - 1; z++) {
                f1.options[z].selected = false;
            }
            if (D < 1) {
                f2.value = "";
                if (FieldName == "ContactName") {
                    document.getElementById(FieldName + "List").innerHTML = "";
                }
                return functionreturnvalue;
            }
        }

        var h = f2.value + ",z";
        C = 0;
        while (h != "z") {
            var tt = instrjis(h, ",");
            var scode = leftjis(h, tt - 1);
            h = midjis(h, tt + 1);
            if (scode != "") {
                for (var x = 1; x <= f1.length - 1; x++) {
                    if (f1.options[x].value == scode) {
                        f1.options[x].selected = true;
                        C = C + 1;
                    }
                }
            }
        }

        if (f1.options[D].selected == true) {
            f1.options[D].selected = false;
        } else {
            f1.options[D].selected = true;
        }

        h = "";
        var p = "<table width=\"100%\" border=\"0\"><tr><td width=\"27%\">Contact</td><td width=\"25%\" align=\"center\">Billable</td><td width=\"20%\">In Group</td><td width=\"20%\">Alone</td></tr>";
        for (var x = 1; x <= f1.length - 1; x++) {
            if (f1.options[x].selected == true) {
                if (h != "") {
                    h = h + ",";
                }
                if (t != "") {
                    var t = t + "<br>";
                }
                h = h + f1.options[x].value;
                p = p + "<tr><td width=\"27%\">&nbsp;&nbsp;" + f1.options[x].text + "</td><td width=\"25%\" align=\"center\"><input type=\"radio\" name=\"" + f1.options[x].value + "R1Billable\" value=\"Yes\" onclick=\"SetContactData(this,'R')\">Yes  <input type=\"radio\" name=\"" + f1.options[x].value + "R1Billable\" value=\"No\" onclick=\"SetContactData(this,'R')\">No</td><td width=\"20%\"><input type=\"text\" name=\"" + f1.options[x].value + "TimeSpentInGroup\" size=\"1\" onChange=\"SetContactData(this,'t')\">&nbsp;Mn</td><td width=\"20%\"><input type=\"text\" name=\"" + f1.options[x].value + "TimeSpentAlone\" size=\"1\" onChange=\"SetContactData(this,'t')\">&nbsp;Mn</td></tr>";
                t = t + f1.options[x].text;
            }
        }
        f2.value = h;
        if (FieldName == "ContactName") {
            document.forms[0].ContactNames.value = t;
            //       '        document.all(FieldName+"List").innerHTML=p
            ResetContactData("0");
        } else {
            document.getElementById(FieldName).value = h;
        }
        return functionreturnvalue;
    }

    function ResetSave() {
        hassubmitted=false;
        functionreturnvalue = null;
        document.getElementById("LockVerbage").style.display = "";
        document.getElementById("_SUBBTTN").style.display = "";
        document.getElementById("_SUBBTTN2").style.display = "";
        document.getElementById("spangvtpagehelp").style.display = "";
        document.getElementById("pagefootersection").style.display = "";
        document.getElementById("footer").style.display = "";
        document.getElementById("LifeSkillsRow").style.display = "";
        document.getElementById("Page1").style.display = "none";
        document.getElementById("Page2").style.display = "none";
        document.getElementById("Page3").style.display = "none";
        document.forms[0].SIGNATURE.focus();
        document.getElementById("savewaitspan").style.display="none";
        ResetAfterSave = true;
        return functionreturnvalue;
    }

    function StripCerot(TheString) {
        functionreturnvalue = null;
        if (lenjis(TheString) < 1) {
            var functionreturnvalue = TheString;
            return functionreturnvalue;
        }
        for (var z = 1; z <= 3; z++) {
            if (leftjis(TheString, 1) == "^") {
                var TheString = midjis(TheString, 2);
            } else {
                functionreturnvalue = TheString;
                return functionreturnvalue;
            }
        }
        functionreturnvalue = TheString;
        return functionreturnvalue;
    }

    function StripClientNumber(TheString) {
        functionreturnvalue = null;
        if (TheString == "") {
            return functionreturnvalue;
        }
        var TheNum = "";
        for (var n = 1; n <= lenjis(TheString); n++) {
            if (numericjis(midjis(TheString, n, 1))) {
                TheNum = TheNum + midjis(TheString, n, 1);
            } else {
                var functionreturnvalue = TheNum;
                return functionreturnvalue;
            }
        }
        return functionreturnvalue;
    }

    function setmultiselect(fldDesc) {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            //               'document.getelementbyid("contactdis").innerHTML = ""+includesvcn15+""
            var g = ""+includesvcn16+"";
            var h = ""+includesvcn17+"z";
            if (h == "") {
                return functionreturnvalue;
            }
            var p = "<table width=\"100%\" border=\"0\"><tr><td width=\"27%\">Contact</td><td width=\"27%\" align=\"center\">Billable</td><td width=\"20%\">In Group</td><td width=\"20%\">Alone</td></tr>";
            while (h != "z") {
                h = StripCerot(h);
                var ClientNum = StripClientNumber(h);
                h = midjis(h, lenjis(ClientNum) + 1);
                if (instrjis(g, "<br>") == 0) {
                    var ClientName = g;
                } else {
                    ClientName = leftjis(g, instrjis(g, "<br>") - 1);
                    g = midjis(g, instrjis(g, ">") + 1);
                }
                if (leftjis(h, 5) == "R1Bil") {
                    if (instrjis(leftjis(h, 15), "Yes") > 0) {
                        var Billable = "Yes";
                    } else {
                        Billable = "No";
                    }
                    h = midjis(h, instrjis(h, "^"));
                    h = StripCerot(h);
                }
                var TimeInGroup = "";
                var TimeAlone = "";
                if (ClientNum == StripClientNumber(h)) {
                    h = midjis(h, lenjis(ClientNum) + 1);
                    if (leftjis(h, 16) == "TimeSpentInGroup") {
                        TimeInGroup = midjis(h, 18, instrjis(h, ",") - 18);
                        h = midjis(h, instrjis(h, "^"));
                        h = StripCerot(h);
                    } else {
                        if (leftjis(h, 14) == "TimeSpentAlone") {
                            TimeAlone = midjis(h, 16, instrjis(h, ",") - 16);
                            h = midjis(h, instrjis(h, "^"));
                            h = StripCerot(h);
                        }
                    }
                }
                if (ClientNum == StripClientNumber(h)) {
                    h = midjis(h, lenjis(ClientNum) + 1);
                    if (leftjis(h, 14) == "TimeSpentAlone") {
                        TimeAlone = midjis(h, 16, instrjis(h, ",") - 16);
                        h = midjis(h, instrjis(h, "^"));
                        h = StripCerot(h);
                    } else {
                        if (leftjis(h, 16) == "TimeSpentInGroup") {
                            TimeInGroup = midjis(h, 18, instrjis(h, ",") - 18);
                            h = midjis(h, instrjis(h, "^"));
                            h = StripCerot(h);
                        }
                    }
                }
                h = StripCerot(h);
                if (TimeInGroup != "" && TimeAlone != "") {
                    p = p + "<tr><td width=\"27%\">&nbsp;&nbsp;" + ClientName + "</td><td width=\"27%\" align=\"center\">" + Billable + "</td><td width=\"20%\">" + TimeInGroup + "&nbsp;Min</td><td width=\"20%\">" + TimeAlone + "&nbsp;Min</td></tr>";
                }
            }
            document.getElementById("ContactNameList").innerHTML = p + "</table>";
            return functionreturnvalue;
        } else {
            h = document.forms[0].elements[fldDesc].value;
            g = document.forms[0].elements["ContactInteractions"].value;
        }
        if (h == "") {
            return functionreturnvalue;
        }
        h = h + ",z";
        var f2 = document.forms[0].elements["_" + fldDesc];
        var C = 0;
        p = "<table width=\"100%\" border=\"0\"><tr><td width=\"27%\">Contact</td><td width=\"27%\" align=\"center\">Billable</td><td width=\"20%\">In Group</td><td width=\"20%\">Alone</td></tr>";
        var t = "";
        while (h != "z") {
            var tt = instrjis(h, ",");
            var scode = leftjis(h, tt - 1);
            h = midjis(h, tt + 1);
            if (scode != "") {
                for (var x = 0; x <= f2.length - 1; x++) {
                    if (f2.options[x].value == scode) {
                        f2.options[x].selected = true;
                        p = p + "<tr><td width=\"27%\">&nbsp;&nbsp;" + f2.options[x].text + "</td><td width=\"27%\" align=\"center\"><input type=\"radio\" name=\"" + f2.options[x].value + "R1Billable\" value=\"Yes\" onclick=\"SetContactData(this,'R')\">Yes  <input type=\"radio\" name=\"" + f2.options[x].value + "R1Billable\" value=\"No\" onclick=\"SetContactData(this,'R')\">No</td><td width=\"20%\"><input type=\"text\" name=\"" + f2.options[x].value + "TimeSpentInGroup\" size=\"1\" onChange=\"SetContactData(this,'t')\">&nbsp;Mn</td><td width=\"20%\"><input type=\"text\" name=\"" + f2.options[x].value + "TimeSpentAlone\" size=\"1\" onChange=\"SetContactData(this,'t')\">&nbsp;Mn</td></tr>";
                        if (t != "") {
                            t = t + "<br>";
                        }
                        t = t + f2.options[x].text;
                        C = C + 1;
                    }
                }
            }
        }
        p = p + "</table>";
        f2.options[0].selected = false;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            f2.style.display = "none";
            document.getElementById(fldDesc + "List").innerHTML = p + "<br>";
            document.getElementById("ctablepshow_" + fldDesc).style.display = "none";
        } else {
            document.getElementById(fldDesc + "List").innerHTML = p;
            document.getElementById("ContactNames").value = t;
        }
        ResetContactData("0");
        return functionreturnvalue;
    }

    function PopContactInteractions(FieldName, TheValue, FieldType) {
        functionreturnvalue = null;
        var f = document.forms[0];
        if (FieldType == "T") {
            document.forms[0].elements[FieldName].value = TheValue;
        } else {
            if (FieldType == "R") {
                var o = f.elements[FieldName];
                if (TheValue == "Yes") {
                    o[0].checked = true;
                } else {
                    o[1].checked = true;
                }
            }
        }
        return functionreturnvalue;
    }

    function SetContactData(TheField, TheFieldType) {
        functionreturnvalue = null;
        var ClientNumber = "";
        for (var x = 1; x <= lenjis(TheField.name); x++) {
            if (numericjis(midjis(TheField.name, x, 1))) {
                ClientNumber = ClientNumber + midjis(TheField.name, x, 1);
            }
        }
        if (ClientNumber == "") {
            return functionreturnvalue;
        }
        var TheValue = "";
        var f = document.forms[0];
        if (TheFieldType == "R") {
            var o = f.elements[TheField.name];
            if (o[0].checked) {
                TheValue = "Yes";
            } else {
                TheValue = "No";
            }
        } else {
            TheValue = TheField.value;
            if (!numericjis(TheValue) && TheValue != "") {
                alert("Please Enter Minutes In Whole Numbers Only.");
                var NewValue = "";
                for (var u = 1; u <= lenjis(TheValue); u++) {
                    if (numericjis(midjis(TheValue, u, 1))) {
                        NewValue = NewValue + midjis(TheValue, u, 1);
                    }
                }
                TheField.value = NewValue;
                TheField.focus();
                return functionreturnvalue;
            }
        }
        if (f.ContactInteractions.value == "") {
            f.ContactInteractions.value = TheField.name + "(" + TheValue + "," + TheFieldType + ")^";
        } else {
            var st = instrjis(f.ContactInteractions.value, TheField.name) - 1;
            if (st < 0) {
                f.ContactInteractions.value = f.ContactInteractions.value + TheField.name + "(" + TheValue + "," + TheFieldType + ")^";
            } else {
                var ed = st + instrjis(midjis(f.ContactInteractions.value, st + 1), "^");
                var str = f.ContactInteractions.value;
                var ln = lenjis(f.ContactInteractions.value);
                f.ContactInteractions.value = leftjis(str, st) + "^" + TheField.name + "(" + TheValue + "," + TheFieldType + ")^";
                if (ln > ed) {
                    f.ContactInteractions.value = f.ContactInteractions.value + midjis(str, ed);
                }
            }
        }
        if (TheField.name == ""+includesvcn1+"R1Billable") {
            var f = document.forms[0];
            var o = f.elements["R1Billable"];
            if (TheValue == "Yes") {
                o[0].checked = true;
            } else {
                o[1].checked = true;
            }
        }
        if (TheField.name == ""+includesvcn1+"TimeSpentInGroup") {
            document.getElementById("TimeSpentInGroup").value = TheValue;
        }
        if (TheField.name == ""+includesvcn1+"TimeSpentAlone") {
            document.getElementById("TimeSpentAlone").value = TheValue;
        }
        var NewString = "";
        var CurrChar = "";
        var y = 0;
        for (var yy = 1; yy <= lenjis(f.ContactInteractions.value); yy++) {
            CurrChar = midjis(f.ContactInteractions.value, yy, 1);
            if (yy < lenjis(f.ContactInteractions.value)) {
                if (CurrChar == "^") {
                    if (midjis(f.ContactInteractions.value, yy + 1, 1) != "^") {
                        NewString = NewString + CurrChar;
                    }
                } else {
                    NewString = NewString + CurrChar;
                }
            } else {
                NewString = NewString + CurrChar;
            }
        }
        f.ContactInteractions.value = NewString;
        if (instrjis(TheField.name, "InGroup") > 0) {
            ResetContactData(TheValue);
        } else {
            ResetContactData("0");
        }
        return functionreturnvalue;
    }

    function ResetContactData(GroupTime) {
        functionreturnvalue = null;
        var f = document.forms[0];
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            var h = ""+includesvcn16+",z";
            var g = ""+includesvcn17+"";
        } else {
            h = f.ContactName.value + ",z";
            g = f.ContactInteractions.value;
        }
        var NewString = "";
        var TempString = "";
        var TheComma = 0;
        var TheFirstParen = 0;
        var AloneTime = 0;
        while (h != "z") {
            var tt = instrjis(h, ",");
            var scode = leftjis(h, tt - 1);
            h = midjis(h, tt + 1);
            while (instrjis(g, scode) > 0) {
                TempString = "";
                var cc = instrjis(g, scode);
                TempString = midjis(g, cc, instrjis(midjis(g, cc), "^"));
                g = leftjis(g, cc - 1) + midjis(g, cc + instrjis(midjis(g, cc), "^"));
                TheComma = instrjis(TempString, ",");
                TheFirstParen = instrjis(TempString, "(");
                if (TheComma - TheFirstParen > 1) {
                    NewString = NewString + "^" + TempString;
                    var TheFieldName = leftjis(TempString, TheFirstParen - 1);
                    var TheValue = midjis(TempString, TheFirstParen + 1, TheComma - TheFirstParen - 1);
                    var TheFieldType = midjis(TempString, TheComma + 1, 1);
                    PopContactInteractions(TheFieldName, TheValue, TheFieldType);
                    if (instrjis(TheFieldName, "Alone") > 0) {
                        AloneTime = AloneTime + cdbljis(TheValue);
                    }
                }
            }
        }
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            return functionreturnvalue;
        }
        if (numericjis(f.TotMinutes.value)) {
            if (AloneTime > cintjis(f.TotMinutes.value)) {
                alert("Warning, The Total Individual Alone Times Entered Exceed The Duration of The Visit.");
            }
            if (numericjis(GroupTime)) {
                if (cintjis(GroupTime) > 0) {
                    if (cintjis(GroupTime) > (cintjis(f.TotMinutes.value) - AloneTime)) {
                        alert("Warning.  Group Time Entered Exceeds Duration Less Sum of Alone Times.");
                    }
                }
            }
        }

        f.ContactInteractions.value = NewString;
        NewString = "";
        var CurrChar = "";
        var y = 0;
        for (var yy = 1; yy <= lenjis(f.ContactInteractions.value); yy++) {
            CurrChar = midjis(f.ContactInteractions.value, yy, 1);
            if (yy < lenjis(f.ContactInteractions.value)) {
                if (CurrChar == "^") {
                    if (midjis(f.ContactInteractions.value, yy + 1, 1) != "^") {
                        NewString = NewString + CurrChar;
                    }
                } else {
                    NewString = NewString + CurrChar;
                }
            } else {
                NewString = NewString + CurrChar;
            }
        }
        f.ContactInteractions.value = "^" + NewString;
        return functionreturnvalue;
    }

    function savemultiselect(fldname, fldnamedesc) {
        functionreturnvalue = null;
        //    'On Error Resume Next
        var f1 = document.forms[0].elements[fldname];
        var f2 = document.forms[0].elements["_" + fldname];
        if (fldnamedesc != "") {
            var f3 = document.forms[0].elements[fldnamedesc];
        }
        var h = "";
        var h2 = "";
        for (var x = 1; x <= f2.length - 1; x++) {
            if (f2.options[x].selected == true) {
                if (h != "") {
                    h = h + ",";
                    h2 = h2 + "<br>";
                }
                var TheText = f2.options[x].text;
                if (instrjis(TheText, chrjis(34)) > 0 || instrjis(TheText, ",") > 0) {
                    var NewText = "";
                    var y = 0;
                    for (var yy = 1; yy <= lenjis(TheText); yy++) {
                        if (midjis(TheText, yy, 1) == chrjis(34)) {
                            NewText = NewText + chrjis(39);
                        } else {
                            if (midjis(TheText, yy, 1) == "," && fldname != "ContactName") {
                                NewText = NewText + ":";
                            } else {
                                NewText = NewText + midjis(TheText, yy, 1);
                            }
                        }
                    }
                    TheText = NewText;
                }
                h = h + f2.options[x].value;
                if (fldnamedesc != "") {
                    h2 = h2 + TheText;
                }
            }
        }
        f1.value = h;
        if (fldnamedesc != "") {
            f3.value = h2;
        }
        return functionreturnvalue;
    }

    function setdefaulttype() {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            if (""+includesvcn18+"" == "ON") {
                document.getElementById("_gvtAdditionalCaseNote").style.display = "none";
            }
            document.getElementById("LifeSkillsPrint").innerHTML = ""+includesvcn19+"";
            //                document.getelementbyid("CaseNoteTypePrint").innerHTML = ""+includesvcn20+""
            document.getElementById("ContactNamePrint").innerHTML = ""+includesvcn15+"";
            return functionreturnvalue;
        } else {
            //document.forms[0].ContactDate.focus();
            if (""+includesvcn18+"" == "ON" && ""+includesvcn21+"" != ""+includesvcn10+"") {
                document.getElementById("_gvtAdditionalCaseNote").style.display = "none";
            }
            var HideSaves = "";
            try {
                HideSaves = parent.window.opener.document.forms[0].CASENOTEMULTIEDIT.value;
            } catch (e) { }
            if (HideSaves != "") {
                document.getElementById("_SUBBTTN1").style.display = "none";
                document.getElementById("_B3").style.display = "none";
            }
            if (""+includesvcn7+"" == "1") {
                return functionreturnvalue;

            } else {
                document.forms[0].DOCSERNO.value = "";
            }
            if (""+includesvcn22+"" == "") {
                return functionreturnvalue;
            }
            var f3 = document.forms[0].elements["_CASENOTETYPE"];
            for (var x = 0; x <= f3.length - 1; x++) {
                if (f3.options[x].value == ""+includesvcn22+"") {
                    f3.options[x].selected = true;
                }
            }
        }
        return functionreturnvalue;
    }

    function CheckLifeSkills() {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        var f = document.forms[0];
        var IsChecked = false;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            if (""+includesvcn23+"" == "ON") {
                IsChecked = true;
            }
        } else {
            IsChecked = f.LifeSkillsAddressed.checked;
        }
        if (IsChecked) {
            document.getElementById("_gvtLIFESKILL").style.display = "";
            document.getElementById("_gvtLifeSkillsComments").style.display = "";
        } else {
            document.getElementById("_gvtLIFESKILL").style.display = "none";
            document.getElementById("_gvtLifeSkillsComments").style.display = "none";
            f.elements["_LIFESKILL"].value = "";
            f.LIFESKILL.value = "";
            f.LIFESKILLS.value = "";
        }
        if (""+includesvcn3+"" == "") {
            document.forms[0].FACM.value = ""+includesvcn24+" "+includesvcn25+"";
        }
        return functionreturnvalue;
    }

    function CheckServiceForm() {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        return functionreturnvalue;
        if (document.forms[0].ServiceForm.checked) {
            document.getElementById("ServiceFormRow").style.display = "";
        } else {
            document.getElementById("ServiceFormRow").style.display = "nonw";
        }
        return functionreturnvalue;
    }

    function OpenSafetyTable() {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return;
         }
        var f = document.forms[0];
        if (f.R1SafetyConcerns[1].checked) {
            document.getElementById("SafetyConcernsTable").style.display = "";
        } else {
            document.getElementById("SafetyConcernsTable").style.display = "none";
        }
        return functionreturnvalue;
    }

    function CheckDuration(TheField) {
        functionreturnvalue = null;
        var f = document.forms[0];
        if (numericjis(f.TotMinutes.value)) {
            if (numericjis(TheField.value)) {
                if (cdbljis(TheField.value) > cdbljis(f.TotMinutes.value)) {
                    alert("This Value Cannot Exceed The Duration Of The Meeting.");
                    TheField.focus();
                }
            }
        }
        return functionreturnvalue;
    }

    function setrate() {
        var f = document.forms[0];
        functionreturnvalue = null;
        if (""+includesvcn14+"" == "PRINTFORMAT" || ""+includesvcn8+"" != "YES") {
            return functionreturnvalue;
        }
        procarrayindex = 0;
        rate1e = 0;
        rateadmine=0;
        var g=0;
// we can now look at the index of the procedure code and checkthe svccontract table...


        rate = 0;
        rateadmin=0;
        clientresp="0";
        copay="0";
        writeoff="";
        clresp="";
        g=f.ProcedureCode.selectedIndex;
        if (g > 0) {
            rate = cdbljis(svccontract[g][3]);
            rateadmin=cdbljis(svccontract[g][4]);
            clientresp=svccontract[g][6];
            copay=svccontract[g][7];
            writeoff=svccontract[g][8];
            clresp=svccontract[g][9];
            procarrayindex=g;
        }
        if (clientresp=="") {clientresp="0"}
        if (copay=="") {copay="0"}
        show_gvtQtyToBill();
        rate1 = rate;
        if (numericjis(f.OVERRIDERATE.value)) {
            rate1 = cdbljis(f.OVERRIDERATE.value);
            rate = rate1;
        }
        if (numericjis(f.OVERRIDERATEADMIN.value)) {
            rateadmin = cdbljis(f.OVERRIDERATEADMIN.value);
        }
        var qty = f.QtyToBill.value;
        if (numericjis(qty)) {
            qty = cdbljis(qty);
        } else {
            qty = 0;
        }
        f.elements["_EXT1"].value = cstrjis(Math.round(rate * qty * 100) / 100);
        f.elements["_PASSAMT1"].value = cstrjis((Math.round(rate * qty * 100) / 100)-(Math.round(rateadmin*qty*100)/100));
        if (!numericjis(f._PASSAMT1.value)) {f._PASSAMT1.value="0"}
        f.CLINICALEXTENSION.value = f.elements["_EXT1"].value;
        f.PASSTHROUGH.value = f.elements["_PASSAMT1"].value;
        if (f.CLIENTRESPPARTY.value=="") {f.CLIENTRESPPARTY.value=clresp}
        if (f.CLIENTRESPONSIBLEAMOUNT.value=="" || f.CLIENTRESPONSIBLEAMOUNT.value=="0" || f.CLIENTRESPONSIBLEAMOUNT.value=="0.00") {
 // $$$ check for percent and adjust...
            if (rightjis(clientresp,1)=="%") {
               clientresp=cdbljis(leftjis(clientresp,lenjis(clientresp)-1)); 
   //            clientresp=Math.round(((rate * qty * 100) / 100) * (clientresp/100));
               clientresp=Math.round(((rate * qty * 100)) * (clientresp/100))/100;
            } else {
               clientresp=cdbljis(clientresp);
            }
            f.CLIENTRESPONSIBLEAMOUNT.value=formatnumberjis(clientresp,2);
        } else {
           clientresp=cdbljis(f.CLIENTRESPONSIBLEAMOUNT.value);
        }
// change here so that clientpayment has to be totally blank to recalc...but only on edit...
        if (f.CLIENTPAYMENT.value=="" || f.CLIENTPAYMENT.value=="0" || f.CLIENTPAYMENT.value=="0.00") {
          if (f.DOCSERNO.value=="" || f.CLIENTPAYMENT.value=="") {
            if (rightjis(copay,1)=="%") {
               copay=cdbljis(leftjis(copay,lenjis(copay)-1)); 
               copay=Math.round(clientresp * (copay/100));
            } else {
               copay=cdbljis(copay);
            }
            f.CLIENTPAYMENT.value=formatnumberjis(copay,2);
          } else {
            copay=cdbljis(f.CLIENTPAYMENT.value);
          }
        } else {
            copay=cdbljis(f.CLIENTPAYMENT.value);
        }
        writeoffamount=cdbljis(clientresp)-cdbljis(copay);
        if ((f.CLIENTWRITEOFF.value=="" || ((f.CLIENTWRITEOFF.value=="0" || f.CLIENTWRITEOFF.value=="0.00") && f.DOCSERNO.value=="")) && writeoffamount!=0 && writeoff!="") {f.CLIENTWRITEOFF.value=formatnumberjis(writeoffamount,2); f.CLIENTWRITEOFFCODE.value=writeoff;}
        calctotal();
        return functionreturnvalue;

// following for later implementation when we look at clinician rates again..
// see if the rate is in our current list....
        var dt=cdatejis(f.ContactDate.value);
        var provider="";
        if (sc!=0 && f.ProcedureCode.selectedIndex>0) {
            for (var zzz=1; zzz<=sc; zzz++) {
                if (svcchk[zzz][1]==f.ProcedureCode.value) {provider=svcchk[zzz][5]}
            }
        }
// we need to find proper item in the list so we can get the right admin rate...
// change to look at 
// 6-PAYSOURCE 7-PROVIDER
//Change here to pull from proper authorization....
        for (var x = 1; x <= procrc; x++) {
            if (procr[x][1] == f.ProcedureCode.value && dt>=procr[x][4] && dt<=procr[x][5] && ((fsource==procr[x][6] && provider==procr[x][7]) || (provider=="" && procr[x][7]==""))) {
//            if (procr[x][1] == f.ProcedureCode.value && dt>=procr[x][4] && dt<=procr[x][5] && ((f.PROVIDERSERVICE.value==procr[x][7] && fsource==procr[x][6]))) {
                g = x;
                break;
            }
        }
        for (var x = 1; x <= procc; x++) {
            if (proc[x][1] == f.ProcedureCode.value) {
                procarrayindex = x;
                break;
            }
        }
        if (g==0 && f.ProcedureCode.value!="") {
            alert("Important:  The procedure you selected is not represented in a Master Contract or Generic Contract (Provider and Funding Source) for the Service Date specified.  Please use another procedure code or make sure your contracts are up to date")
        }
        avtext="";
        try {
          svtext = f.Server[f.Server.selectedIndex].text;
        } catch(e) {
          svtext = f._Serverajax.value;
        }
        var ratetype = -1;
        var tt = instrjis(svtext, "Pay Level:");
        if (tt != 0) {
            svtext = midjis(svtext, tt + 11);
            if (svtext == "1A") {
                ratetype = 0;
            }
            if (svtext == "1B") {
                ratetype = 1;
            }
            if (svtext == "1C") {
                ratetype = 2;
            }
            if (svtext == "2A") {
                ratetype = 3;
            }
            if (svtext == "2B") {
                ratetype = 4;
            }
            if (svtext == "2C") {
                ratetype = 5;
            }
            if (svtext == "3A") {
                ratetype = 6;
            }
            if (svtext == "3B") {
                ratetype = 7;
            }
            if (svtext == "3C") {
                ratetype = 8;
            }
        }
        if (ratetype == -1) {
            f.CLINICIANRATE.value = "Professional Level and/or Rate Level not set in HRFORM";
        } else {
            var rt = proc[procarrayindex][6] + ",,,";

            for (var x = 1; x <= ratetype; x++) {
                tt = instrjis(rt, ",");
                rt = midjis(rt, tt + 1);
            }
            tt = instrjis(rt, ",");
            if (tt > 0) {
                rate1e = fixdbl(leftjis(rt, tt - 1));
            }
        }
        if (rate1e == -1) {
            f.CLINICIANRATE.value = "Not qualified for service";
        } else {
            f.CLINICIANRATE.value = cstrjis(Math.round(rate1e * 100) / 100);
        }
        f.elements["_EXT1"].value = cstrjis(Math.round(rate * qty * 100) / 100);
        f.elements["_PASSAMT1"].value = cstrjis((Math.round(rate * qty * 100) / 100)-(Math.round(rateadmin*qty*100)/100));
        f.CLINICALEXTENSION.value = f.elements["_EXT1"].value;
        f.PASSTHROUGH.value = f.elements["_PASSAMT1"].value;
        calctotal();
        return functionreturnvalue;
    }

    function setratem() {
        functionreturnvalue = null;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            return functionreturnvalue;
        }
        var g = 0;
        var f = document.forms[0];
        var rate = 0;
        rate2e = 0;
        g=f.ProcedureMileage.selectedIndex;
        if (g > 0) {
            rate = cdbljis(svccontractm[g][3]);
            rate2e=0; // used to be procm[g][6] rate reimbursabel...sb passthrough
        }
        rate2 = rate;
        var qty = f.Mileage.value;
        if (numericjis(qty)) {
            qty = cdbljis(qty);
        } else {
            qty = 0;
        }
        f.elements["_EXT2"].value = cstrjis(Math.round(rate * qty * 100) / 100);
        f.MILEAGEEXTENSION.value = f.elements["_EXT2"].value;
        calctotal();
        return functionreturnvalue;
    }

    function resetclientresp() {
   // first check, if we are editing a record, don't reset the amounts.
       if (includesvcn3!="") {return}
       f=document.forms[0];
       f.CLIENTRESPPARTY.value="";
       f.CLIENTRESPONSIBLEAMOUNT.value="";
       f.CLIENTWRITEOFF.value="";
       f.CLIENTPAYMENT.value="";
    }

    function calctotal() {
        functionreturnvalue = null;
        var f = document.forms[0];
// pass the pass through provider on ....
        clientresp=0;
        try {clientresp=cdbljis(f.CLIENTRESPONSIBLEAMOUNT.value)} catch(e) {}
        if (!numericjis(clientresp)) {clientresp=0}

        clientwoff=0;
        try {clientwoff=cdbljis(f.CLIENTWRITEOFF.value)} catch(e) {}
        if (!numericjis(clientwoff)) {clientwoff=0}

        copay=0;
        try {copay=cdbljis(f.CLIENTPAYMENT.value)} catch(e) {}
        if (!numericjis(copay)) {copay=0}

        clientresp2=0;
        try {clientresp2=cdbljis(f.CLIENTRESPONSIBLEAMOUNT2.value)} catch(e) {}
        if (!numericjis(clientresp2)) {clientresp2=0}

        clientwoff2=0;
        try {clientwoff2=cdbljis(f.CLIENTWRITEOFF2.value)} catch(e) {}
        if (!numericjis(clientwoff2)) {clientwoff2=0}

        copay2=0;
        try {copay2=cdbljis(f.CLIENTPAYMENT2.value)} catch(e) {}
        if (!numericjis(copay2)) {copay2=0}

        insurancewriteoff=0;
        try {insurancewriteoff=cdbljis(f.INSURANCEWRITEOFF.value)} catch(e) {}
        if (!numericjis(insurancewriteoff)) {insurancewriteoff=0}

        insurancepay=0;
        try {insurancepay=cdbljis(f.INSURANCEPAYMENT.value)} catch(e) {}
        if (!numericjis(insurancepay)) {insurancepay=0}

        f.elements["_PASSPROVIDER1"].value=f.PROVIDERSERVICE.value;
        var g1 = f.elements["_EXT1"].value;
        if (numericjis(g1)) {
            g1 = cdbljis(g1);
            f.elements["_SERVICE1"].value = f.ProcedureCode.value;
            try {
                f.elements["_DESC1"].value = f.ProcedureCode[f.ProcedureCode.selectedIndex].text;
            } catch (e) { }
            f.elements["_UNTPRC1"].value = cstrjis(rate1);
            f.elements["_QTY1"].value = f.QtyToBill.value;
        } else {
            g1 = 0;
            f.elements["_SERVICE1"].value = "unspecified";
            f.elements["_DESC1"].value = "";
            f.elements["_UNTPRC1"].value = "0";
            f.elements["_QTY1"].value = "0";
        }
        var g2 = f.elements["_EXT2"].value;
        if (numericjis(g2)) {
            g2 = cdbljis(g2);
            f.elements["_SERVICE2"].value = f.ProcedureMileage.value;
            try {
                f.elements["_DESC2"].value = f.ProcedureMileage[f.ProcedureMileage.selectedIndex].text;
            } catch (e) { }
            f.elements["_UNTPRC2"].value = cstrjis(rate2);
            f.elements["_QTY2"].value = f.Mileage.value;
        } else {
            g2 = 0;
            f.elements["_SERVICE2"].value = "";
            f.elements["_DESC2"].value = "";
            f.elements["_UNTPRC2"].value = "0";
            f.elements["_QTY2"].value = "0";
        }
//update so that copay items are NOT updated when an edit record is done
        if (includesvcn3=="") {
           if (clientresp+clientresp2>(g1+g2)) {alert("Copay responsible amount(s) are greater than the service totals.  Resetting to 0"); f.CLIENTRESPONSIBLEAMOUNT.value="0"; clientresp=0; f.CLIENTRESPONSIBLEAMOUNT2.value="0"; clientresp2=0;}
           if (copay>clientresp) {alert("Copay 1 is greater than the responsible amount.  Resetting to 0"); f.CLIENTPAYMENT.value="0"; copay=0;}
           if (copay2>clientresp2) {alert("Copay 2 is greater than the client responsible amount.  Resetting to 0"); f.CLIENTPAYMENT2.value="0"; copay2=0;}
        }
        clbal=clientresp-copay;
        if (includesvcn3=="") {
           if (clientwoff>clbal) {alert("Writeoff amount 1 is more than the balance.  Resetting to the balance"); f.CLIENTWRITEOFF.value=formatnumberjis(cstrjis(clbal),2); clientwoff=clbal}
        } else {
           if (clientwoff>clientresp) {clientwoff=clientresp; f.CLIENTWRITEOFF.value=formatnumberjis(clientwoff,2); alert("Writeoff is being reset to the client responsible amount since the writeoff cannot be more than this");}
        }
        clbal2=clientresp2-copay2;
        if (includesvcn3=="") {
           if (clientwoff2>clbal2) {alert("Writeoff amount 2 is more than the balance.  Resetting to the balance"); f.CLIENTWRITEOFF2.value=formatnumberjis(cstrjis(clbal),2); clientwoff2=clbal}
        } else {
           if (clientwoff2>clientresp2) {clientwoff2=clientresp2; f.CLIENTWRITEOFF.value=formatnumberjis(clientwoff2,2); alert("Writeoff 2 is being reset to the second balance writeoff cannot be more than this");}
        }
        clbal=clbal-clientwoff;
        clbal2=clbal2-clientwoff2;
        f.INSURANCEBALANCE.value = formatnumberjis(cstrjis(g1 + g2 - clientresp-clientresp2),2);
        insbal=g1+g2-clientresp-clientresp2-insurancewriteoff-insurancepay;
       
        document.getElementById("spanclientbalance").innerHTML=formatnumberjis(cstrjis(clbal),2);
        document.getElementById("spanclientbalance2").innerHTML=formatnumberjis(cstrjis(clbal2),2);
        document.getElementById("insurancebalancespan").innerHTML=formatnumberjis(cstrjis(insbal),2);
        //     f.DATE.value=f.ContactDate.value
        //     f.INV_DATE.value=f.ContactDate.value
// change to use new service date field
        f.DATE.value = ""+includesvcn11+"";
        f.INV_DATE.value = ""+includesvcn11+"";
        f.DATE.value=f.SERVICEDATE.value;
        f.INV_DATE.value=f.INV_DATE.value;
        calcemployee();
        return functionreturnvalue;
    }

    function calcemployee() {
        functionreturnvalue = null;
        var f = document.forms[0];
        f.CLINICIANMILEAGERATE.value = cstrjis(Math.round(fixdbl(rate2e) * 100) / 100);
        f.CLINICIANMILEAGEEXTENSION.value = cstrjis(Math.round(fixdbl(f.Mileage.value) * fixdbl(f.CLINICIANMILEAGERATE.value) * 100) / 100);
        f.CLINICIANTOTAL.value = cstrjis(Math.round(fixdbl(f.QtyToBill.value) * fixdbl(f.CLINICIANRATE.value) * 100) / 100);
        f.elements["_PRATE1"].value = f.CLINICIANRATE.value;
        f.elements["_PRATE2"].value = f.CLINICIANMILEAGERATE.value;
        f.elements["_PEXT1"].value = f.CLINICIANTOTAL.value;
        f.elements["_PEXT2"].value = f.CLINICIANMILEAGEEXTENSION.value;

        f.elements["_PADJ1"].value = f.AdjustmentRate.value;
        return functionreturnvalue;
    }

    function fixdbl(t) {
        functionreturnvalue = null;
        if (numericjis(t)) {
            var functionreturnvalue = cdbljis(t);
        } else {
            functionreturnvalue = 0;
        }
        return functionreturnvalue;
        return functionreturnvalue;
    }

    function show_gvtQtyToBill() {
        functionreturnvalue = null;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            return functionreturnvalue;
        }
        var f = document.forms[0];

        uom=getprocunitdef2(f.ProcedureCode.value);

        var g = procarrayindex;
        if (g == 0) {
            document.getElementById("_gvtQtyToBill").style.display = "none";
            f.QtyToBill.value = "1";
            return functionreturnvalue;
        }
  // taken out so EA isn't handled any differently
  //      if (leftjis(ucasejis(uom), 2) == "EA") {
  //          document.getElementById("_gvtQtyToBill").style.display = "none";
  //          f.QtyToBill.value = "1";
  //          return functionreturnvalue;
  //      }
        document.getElementById("_gvtQtyToBill").style.display = "";
        document.getElementById("uomspan").innerHTML = uom;
        setqty();
        return functionreturnvalue;
    }

    function setinsurance() {
        functionreturnvalue = null;
        if (""+includesvcn14+"" == "PRINTFORMAT") {
            for (var x = 1; x <= insc; x++) {
                if (ins[x][1] == ""+includesvcn26+"") {
                    var extratext = "";
                    if (ins[x][9] != "") {
                        extratext = " Auth#: " + ins[x][9];
                    }
                    document.getElementById("ctablepshowInsurance").innerHTML = ins[x][2] + " Effective " + cstrjis(ins[x][4]) + " to " + cstrjis(ins[x][5]) + extratext;
                    break;
                }
            }
            if (instrjis(ins[x][2], "Medicaid") == 0) {
                document.getElementById("MileageSection2").style.display = "";
                document.getElementById("MileageSection3").style.display = "";
                document.getElementById("gvtMileage").style.display = "";
                document.getElementById("gvtProcedureMileage").style.display = "";
            }
            return functionreturnvalue;
        }

        var f = document.forms[0];
        var o = f.Insurance;
        if (!datejis(f.ContactDate.value)) {
            o.length = 1;
            o[0].value = "";
            o[0].text = "Put a valid date in Contact Date to view available funding sources";
            f.ProcedureCode.length = 1;
            f.ProcedureMileage.length = 1;
            return functionreturnvalue;
        }
// at this point populate the provider field....
        var dt=cdatejis(f.ContactDate.value);
        var oldprof=f.PROVIDERSERVICE.value;
        var o2=f.PROVIDERSERVICE;
        o2.length=1;
        o2[0].value="";
        o2[0].text="(please select)";
// first see if ALL insfull records for this funding source has a provider...if so use only that provider....
        provlist="";
        for (x=1; x<=insfullc; x++) {
            if (f.Insurance.value==insfull[x][1]) {
               if (insfull[x][10]=="") {x=insfullc+1; provlist="" // means we can't use this...
               } else {
               provlist=provlist+"|"+insfull[x][10]+"|"}
            }
        }

// provlist is empty for no filter, otherwise has list of valid providers for this funding record..
        var inlist="";
        for (x=1; x<=ProvCount; x++) {
           if (dt>=cdatejis(ProvData[x][2]) && dt<=cdatejis(ProvData[x][3])) {
             if (instrjis(inlist,"|"+ProvData[x][1]+"|")==0 && (provlist=="" || instrjis(provlist,"|"+ProvData[x][1]+"|")!=0)) {
               inlist=inlist+"|"+ProvData[x][1]+"|";
               o2.length=o2.length+1;
               o2[o2.length-1].value=ProvData[x][1];
               o2[o2.length-1].text=ProvData[x][4];
             }
           }
        }
        if (o2.length==1) {o2[0].text="No Placements/Funding Detail for the specified date"} 
        if (o2.length==2) {o2[0].value=o2[1].value; o2[0].text=o2[1].text; o2.length=1}
        if (o2.length==1) {o2.selectedIndex=0} else {o2.value=oldprof} 

        if (InitialFormLoad) {
            curinsvalue = ""+includesvcn26+""; //fieldvalue insurance
        } else {
            curinsvalue = o.value;
        }
        InitialFormLoad = false;
        var d = cdatejis(f.ContactDate.value);
        o.length = 1;
        o[0].value = "";
        o[0].text = "(Please select)";
        var hasins = 0;
        for (var x = 1; x <= insc; x++) {
            if (d >= ins[x][4] && d <= ins[x][5]) {
                o.length = o.length + 1;
                o[o.length - 1].value = ins[x][1];
                extratext = "";
                if (ins[x][9] != "") {
                    extratext = " Auth#: " + ins[x][9];
                }
                o[o.length - 1].text = ins[x][2] + " Effective " + cstrjis(ins[x][4]) + " to " + cstrjis(ins[x][5]) + extratext;
                hasins = 1;
            }
        }
        if (hasins == 0) {
            o[0].text = "No funding sources available";
        }
        if (curinsvalue!="") {o.value = curinsvalue}
        if (o.value != "") {
            for (var x = 1; x <= insc; x++) {
                if (o.value == ins[x][1]) {
                    f.FUNDINGSOURCE.value = ins[x][2];
                    checkwaterfall();
                    fsource=ins[x][11];
                }
            }
        }

        if (curinsvalue == "" && 1 == 0) {
            document.getElementById("MileageSection1").style.display = "none";
            document.getElementById("MileageSection2").style.display = "none";
            document.getElementById("MileageSection3").style.display = "none";
            document.getElementById("gvtMileage").style.display = "none";
            document.getElementById("gvtProcedureMileage").style.display = "none";
            f.ProcedureCode.length = 1;
            f.ProcedureMileage.length = 1;
        } else {
            setproclist();
            procdesc="";
            if (o.selectedIndex>=0) {procdesc=o[o.selectedIndex.text]}
            if (instrjis(procdesc, "Medicaid") == 0) {
                document.getElementById("MileageSection1").style.display = "";
                document.getElementById("MileageSection2").style.display = "";
                document.getElementById("MileageSection3").style.display = "";
                document.getElementById("gvtMileage").style.display = "";
                document.getElementById("gvtProcedureMileage").style.display = "";
                GetMileageTotal();
            } else {
                f.CLINICIANMILEAGERATE.value = "0";
                f.CLINICIANMILEAGEEXTENSION.value = "0";
                f.Mileage.value = "";
                f.ProcedureMileage.value = "";
                var fullhlink = "genfunc.exe?FULLFUNCTION^BLANKFORM|FORMNAME(MileageDelete)|CURRENTSERIAL("+includesvcn27+")|SESSIONID("+includesvcn2+")|SUBMITTIME(" + rightjis(cstrjis(Date()), 5) + ")^";
           //don't perform if we are coming passed from the scheduler
                if (includesvcn57=="") {parent.fvalidate.location = fullhlink}
                document.getElementById("MileageSection1").style.display = "none";
                document.getElementById("MileageSection2").style.display = "none";
                document.getElementById("MileageSection3").style.display = "none";
                document.getElementById("gvtMileage").style.display = "none";
                document.getElementById("gvtProcedureMileage").style.display = "none";
            }
        }
        return functionreturnvalue;
    }

    function checkwaterfall() {
        f=document.forms[0];
        document.getElementById("spanwaterfall").style.display="none";
        if (f.FUNDINGSOURCE.value!="" &&includesvcn51!="" && includesvcn51!=f.FUNDINGSOURCE.value && includesvcn43!="") {
            document.getElementById("spanwaterfall").style.display="";
        } else {
            f.WATERFALLBILL.checked=false;
        }
    }

    function setproclist() {
        sc=0;
        functionreturnvalue = null;
        var f = document.forms[0];
        if(includesvcn8 != "YES"){return functionreturnvalue} //SJG
        var oldprocv = f.ProcedureCode.value;
        var oldprocm = f.ProcedureMileage.value;
        var paysource="";
        var provider="";
        var insuranceform = "";
        var svcallow = "";
        for (var x = 1; x <= insc; x++) {
            if (ins[x][1] == f.Insurance.value) {
                insuranceform = ins[x][6];
                region = ins[x][7];
                paysource=ins[x][11];
                cclass = ins[x][8];
                svcallow = ins[x][10];
                break;
            }
        }
        //*we have our insurance form, now let's build our procedure lists to only show that one...
        var o = f.ProcedureCode;
        o.length = 1;
        o[0].value = "";
        o[0].text = "(Please select)";
        dt=cdatejis(f.ContactDate.value);
        svccontract=new Array(500);
        svccontractm=new Array(500);
        for (xgvt=1; xgvt<=500; xgvt++) {
           svccontract[xgvt]=new Array (9);
           svccontractm[xgvt]=new Array (9);
        }
        svccontractc=0;
        svccontractmc=0;
        lastprovider="";
        lastservice="";
        lastclientresp="";
        lastcopay="";
        lastwriteoff="";
        lastrate="";
        lastclresp="";
        if (svcallow == "") {
          if ((""+includesvcn28+""!="") || (""+includesvcn29+""!="" && f.Insurance.value!="")) {
              svccontractc=0;
              for (var x = 1; x <= procc; x++) {
// change so all codes show up if appropriate 
//                if (insuranceform == "" || insuranceform == proc[x][5] || proc[x][5]=="") {
// try to find the rate for the item...
                    rtz="";
// procr 1=code 2=rate 3-adminrate 4-start 5-end 6-paysource 7-provider, 8 -type 'M' mileage
                   for (xgvt=1; xgvt<=procrc; xgvt++) {
                      if (dt>=procr[xgvt][4] && dt<=procr[xgvt][5] && proc[x][1]==procr[xgvt][1] && procr[xgvt][8]=="" && (paysource==procr[xgvt][6] || procr[xgvt][6]=="") && (provz==procr[xgvt][7] || procr[xgvt][7]=="")) {
                         o.length = o.length + 1;
                         o[o.length - 1].value = proc[x][1];
                         o[o.length - 1].text = proc[x][2] + " [" + proc[x][1] + "] Units: " + proc[x][4] + " [no authorized unit limits]";
// we are showing all items, need to include in our backup contract amount....
                         svccontractc=svccontractc+1
                         svccontract[svccontractc][1]=proc[x][1];
                         svccontract[svccontractc][2]=proc[x][2];
                         svccontract[svccontractc][3]=procr[xgvt][2];
                         svccontract[svccontractc][4]=procr[xgvt][3];
                         svccontract[svccontractc][6]="0";
                         svccontract[svccontractc][7]="0";
                         svccontract[svccontractc][8]="";
                         svccontract[svccontractc][9]="";
                         svccontract[svccontractc][5]=getprocunitdef(proc[x][5]);
                         xgvt=procrc+1;  // to end the loop
                      }
                   }
//                }
              }
           }
        } else {
            svcchk = new Array(500);
            for (var xgvt = 1; xgvt <= 100; xgvt++) {
                svcchk[xgvt] = new Array(9);
            }
            sc = 0;
            svcallow = svcallow + ",,,,,,,,;z";
            var svcallow2 = svcallow + ",,,,,,,;z";
            while (svcallow != "z") {
                var tt = instrjis(svcallow, ";");
                var g1 = leftjis(svcallow, tt - 1)+",,,,,,,";
                svcallow = midjis(svcallow, tt + 1);
                svc = "";
                units = "";
                ext = "";
                rate = "";
                provider="";
                clientresp="";
                copay="";
                writeoff="";
                clresp="";
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    svc = leftjis(g1, tt - 1);
                    g1 = midjis(g1, tt + 1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    units = leftjis(g1, tt - 1);
                    g1 = midjis(g1, tt + 1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    ext = leftjis(g1, tt - 1);
                    g1 = midjis(g1, tt + 1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    rate = leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    provider = leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    clientresp=leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    copay = leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    writeoff = leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    clresp = leftjis(g1, tt - 1);
                    g1=midjis(g1,tt+1);
                }
                if (provider==f.PROVIDERSERVICE.value) {lastrate=rate; lastprovider=provider; lastservice=svc; lastclientresp=clientresp; lastcopay=copay; lastwriteoff=writeoff; lastclresp=clresp;}
                if (trimjis(svc) != "") {
                    sc = sc + 1;
                    svcchk[sc][1] = svc;
                    svcchk[sc][2] = units;
                    svcchk[sc][3] = ext;
                    svcchk[sc][4] = rate;
                    svcchk[sc][5] = provider;
                    svcchk[sc][6] = clientresp;
                    svcchk[sc][7] = copay;
                    svcchk[sc][8] = writeoff;
                    svcchk[sc][9] = clresp;
//                    alert("svc/units/ext/rate/provider: "+svcchk[sc][1]+"/"+svcchk[sc][2]+"/"+svcchk[sc][3]+"/"+svcchk[sc][4]+"/"+svcchk[sc][5]);
                }
            }
//            alert(cstrjis(sc)+"/"+lastprovider+"/"+lastservice);
         // let's check for a provider & no services.....
            if (lastprovider!="" && lastservice=="") {
// let's build our svcchk array with all services!
//                 alert("We have a provider but no services!");
                 if (!numericjis(lastclientresp)) {lastclientresp="0"}
                 if (!numericjis(lastcopay)) {lastcopay="0"}
            }
            var extr;
            var foundprovider=0;
            var svcall="";
// change to now instead go through the valid contract to determine if we're ok with the service
            stt="";
// let's look for exact match in the funding source record....
          hasmatch=0;  // to see if we are looking at various contracts...
           for (var x=1; x <= insfullc; x++) {
                if (dt>=insfull[x][2] && dt<=insfull[x][3] && f.PROVIDERSERVICE.value==insfull[x][10] && f.Insurance.value==insfull[x][1] && fsource==insfull[x][5] && lastservice!="") {
                   svccontractc=svccontractc+1
                   svccontract[svccontractc][1]=insfull[x][6];
                   svccontract[svccontractc][2]=getprocdesc(insfull[x][6]);
                   svccontract[svccontractc][3]=findrate(dt,insfull[x][6],f.PROVIDERSERVICE.value,fsource);
                   svccontract[svccontractc][4]=findratea(dt,insfull[x][6],f.PROVIDERSERVICE.value,fsource);
                   svccontract[svccontractc][5]=getprocunitdef(insfull[x][6]);
                   svccontract[svccontractc][6]=insfull[x][11];
                   svccontract[svccontractc][7]=insfull[x][12];
                   svccontract[svccontractc][8]=insfull[x][13];
                   svccontract[svccontractc][9]=insfull[x][14];
                   stt=stt+"|"+procr[x][1]+"|";
                   hasmatch=1;
                }
            }
// svccontract: 1-proc 2-description 3-unitrate 4-admin rate 5-unit description
// pass 1 is exact match paysourc, provider, etc.
          if (hasmatch==0) {
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="" && f.PROVIDERSERVICE.value==procr[x][7] && fsource==procr[x][6] && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractc=svccontractc+1
                   svccontract[svccontractc][1]=procr[x][1];
                   svccontract[svccontractc][2]=getprocdesc(procr[x][1]);
                   svccontract[svccontractc][3]=procr[x][2];
                   svccontract[svccontractc][4]=procr[x][3];
                   svccontract[svccontractc][5]=getprocunitdef(procr[x][1]);
                   svccontract[svccontractc][6]=lastclientresp;
                   svccontract[svccontractc][7]=lastcopay;
                   svccontract[svccontractc][8]=lastwriteoff;
                   svccontract[svccontractc][9]=lastclresp;
                   stt=stt+"|"+procr[x][1]+"|";
                   hasmatch=1;
                }
            }
          }

          if (hasmatch==0) {
// pass 2 is exact match provider, blank paysource
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="" && f.PROVIDERSERVICE.value==procr[x][7] && procr[x][6]=="" && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractc=svccontractc+1
                   svccontract[svccontractc][1]=procr[x][1];
                   svccontract[svccontractc][2]=getprocdesc(procr[x][1]);
                   svccontract[svccontractc][3]=procr[x][2];
                   svccontract[svccontractc][4]=procr[x][3];
                   svccontract[svccontractc][5]=getprocunitdef(procr[x][1]);
                   svccontract[svccontractc][6]=lastclientresp;
                   svccontract[svccontractc][7]=lastcopay;
                   svccontract[svccontractc][8]=lastwriteoff;
                   svccontract[svccontractc][9]=lastclresp;
                   stt=stt+"|"+procr[x][1]+"|";
                   hasmatch=1;
                }
            }
          }
// pass 1 is exact match paysource, blank provider.
          if (hasmatch==0) {
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="" && procr[x][7]=="" && fsource==procr[x][6] && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractc=svccontractc+1
                   svccontract[svccontractc][1]=procr[x][1];
                   svccontract[svccontractc][2]=getprocdesc(procr[x][1]);
                   svccontract[svccontractc][3]=procr[x][2];
                   svccontract[svccontractc][4]=procr[x][3];
                   svccontract[svccontractc][5]=getprocunitdef(procr[x][1]);
                   svccontract[svccontractc][6]=lastclientresp;
                   svccontract[svccontractc][7]=lastcopay;
                   svccontract[svccontractc][8]=lastwriteoff;
                   svccontract[svccontractc][9]=lastclresp;
                   stt=stt+"|"+procr[x][1]+"|";
                   hasmatch=1;
                }
            }
          }
// pass 1 is for true master contracts
          if (hasmatch==0) {
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="" && procr[x][7]=="" && procr[x][6]=="" && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractc=svccontractc+1
                   svccontract[svccontractc][1]=procr[x][1];
                   svccontract[svccontractc][2]=getprocdesc(procr[x][1]);
                   svccontract[svccontractc][3]=procr[x][2];
                   svccontract[svccontractc][4]=procr[x][3];
                   svccontract[svccontractc][5]=getprocunitdef(procr[x][1]);
                   svccontract[svccontractc][6]=lastclientresp;
                   svccontract[svccontractc][7]=lastcopay;
                   svccontract[svccontractc][8]=lastwriteoff;
                   svccontract[svccontractc][9]=lastclresp;
                   stt=stt+"|"+procr[x][1]+"|";
                   hasmatch=1;
                }
            }
          }
// now let's sort our array and output it.....
// CHANGE TO SORT BY DESCRIPTION...
            y=1;
            while (y==1) {
                y=0;
                for (x=1; x<svccontractc; x++) {
                    if (svccontract[x][2]>svccontract[x+1][2]) {
                        y=1;
                        for (xz=1; xz<=9; xz++) {
                             txz=svccontract[x][xz];
                             svccontract[x][xz]=svccontract[x+1][xz];
                             svccontract[x+1][xz]=txz;
                        }
                    }
                }
            }
            for (yy=1; yy<=svccontractc; yy++) {
                o.length = o.length + 1;
                o[o.length - 1].value = svccontract[yy][1];
                o[o.length - 1].text=svccontract[yy][2]+" ["+svccontract[yy][1]+"] Units/Rate: "+svccontract[yy][5]+"/"+cstrjis(svccontract[yy][3])
            }
        }
        o.value = oldprocv;
        var o = f.ProcedureMileage;
        o.length = 1;
        o[0].value = "";
        o[0].text = "(Please select)";
        if (svcallow == "") {
          if ((""+includesvcn28+""!="") || (""+includesvcn29+""!="" && f.Insurance.value!="")) {
            for (var x = 1; x <= proccm; x++) {
//                if (insuranceform == "" || insuranceform == procm[x][5]) {
                    o.length = o.length + 1;
                    o[o.length - 1].value = procm[x][1];
                    o[o.length - 1].text = procm[x][2] + " [" + procm[x][1] + "] Units: Miles";
//                }
            }
           }
        } else {
            svcchk2 = new Array(100);
            for (var xgvt = 1; xgvt <= 100; xgvt++) {
                svcchk2[xgvt] = new Array(9);
            }
            sc = 0;
            svcallow = svcallow2;
            while (svcallow != "z") {
                tt = instrjis(svcallow, ";");
                g1 = leftjis(svcallow, tt - 1);
                svcallow = midjis(svcallow, tt + 1);
                svc = "";
                units = "";
                ext = "";
                rate = "";
                clientresp="0";
                copay="0";
                writeoff="";
                clresp="";
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    svc = leftjis(g1, tt - 1);
                    g1 = midjis(g1, tt + 1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    units = leftjis(g1, tt - 1);
                    g1 = midjis(g1, tt + 1);
                }
                tt = instrjis(g1, ",");
                if (tt != 0) {
                    ext = leftjis(g1, tt - 1);
                    rate = midjis(g1, tt + 1);
                }
                if (svc != "") {
                    sc = sc + 1;
                    svcchk2[sc][1] = svc;
                    svcchk2[sc][2] = units;
                    svcchk2[sc][3] = ext;
                    svcchk2[sc][4] = rate;
                    svcchk2[sc][5] = "";
                    svcchk2[sc][6]=clientresp;
                    svcchk2[sc][7]=copay;
                    svcchk2[sc][8]=writeoff;
                    svcchk2[sc][9]=clresp;
                }
            }
            stt="";
// let's see what services we can use...
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="M" && f.PROVIDERSERVICE.value==procr[x][7] && fsource==procr[x][6] && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractmc=svccontractmc+1
                   svccontractm[svccontractmc][1]=procr[x][1];
                   svccontractm[svccontractmc][2]=getprocdesc(procr[x][1]);
                   svccontractm[svccontractmc][3]=procr[x][2];
                   svccontractm[svccontractmc][4]=procr[x][3];
                   svccontractm[svccontractmc][5]=getprocunitdef(procr[x][1]);
                   svccontractm[svccontractmc][6]=clientresp;
                   svccontractm[svccontractmc][7]=copay;
                   svccontractm[svccontractmc][8]=writeoff;
                   svccontractm[svccontractmc][9]=clresp;
                   stt=stt+"|"+procr[x][1]+"|";
                }
            }

// pass 2 is exact match provider, blank paysource
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="M" && f.PROVIDERSERVICE.value==procr[x][7] && procr[x][6]=="" && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractmc=svccontractmc+1
                   svccontractm[svccontractmc][1]=procr[x][1];
                   svccontractm[svccontractmc][2]=getprocdesc(procr[x][1]);
                   svccontractm[svccontractmc][3]=procr[x][2];
                   svccontractm[svccontractmc][4]=procr[x][3];
                   svccontractm[svccontractmc][5]=getprocunitdef(procr[x][1]);
                   svccontractm[svccontractmc][6]=clientresp;
                   svccontractm[svccontractmc][7]=copay;
                   svccontractm[svccontractmc][8]=writeoff;
                   svccontractm[svccontractmc][9]=clresp;
                   stt=stt+"|"+procr[x][1]+"|";
                }
            }

// pass 1 is exact match paysource, blank provider.
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="M" && procr[x][7]=="" && fsource==procr[x][6] && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractmc=svccontractmc+1
                   svccontractm[svccontractmc][1]=procr[x][1];
                   svccontractm[svccontractmc][2]=getprocdesc(procr[x][1]);
                   svccontractm[svccontractmc][3]=procr[x][2];
                   svccontractm[svccontractmc][4]=procr[x][3];
                   svccontractm[svccontractmc][5]=getprocunitdef(procr[x][1]);
                   svccontractm[svccontractmc][6]=clientresp;
                   svccontractm[svccontractmc][7]=copay;
                   svccontractm[svccontractmc][8]=writeoff;
                   svccontractm[svccontractmc][9]=clresp;
                   stt=stt+"|"+procr[x][1]+"|";
                }
            }

// pass 1 is for true master contracts
            for (var x = 1; x <= procrc; x++) {
                if (dt>=procr[x][4] && dt<=procr[x][5] && procr[x][8]=="M" && procr[x][7]=="" && procr[x][6]=="" && instrjis(stt,"|"+procr[x][1])==0) {
                   svccontractmc=svccontractmc+1
                   svccontractm[svccontractmc][1]=procr[x][1];
                   svccontractm[svccontractmc][2]=getprocdesc(procr[x][1]);
                   svccontractm[svccontractmc][3]=procr[x][2];
                   svccontractm[svccontractmc][4]=procr[x][3];
                   svccontractm[svccontractmc][5]=getprocunitdef(procr[x][1]);
                   svccontractm[svccontractmc][6]=clientresp;
                   svccontractm[svccontractmc][7]=copay;
                   svccontractm[svccontractmc][8]=writeoff;
                   svccontractm[svccontractmc][9]=clresp;
                   stt=stt+"|"+procr[x][1]+"|";
                }
            }
// now let's sort our array and output it.....
            y=1;
            while (y==1) {
                y=0;
                for (x=1; x<svccontractmc; x++) {
                    if (svccontractm[x][1]>svccontractm[x+1][1]) {
                        y=1;
                        for (xz=1; xz<=9; xz++) {
                             txz=svccontractm[x][xz];
                             svccontractm[x][xz]=svccontractm[x+1][xz];
                             svccontractm[x+1][xz]=txz;
                        }
                    }
                }
            }
            for (yy=1; yy<=svccontractmc; yy++) {
                o.length = o.length + 1;
                o[o.length - 1].value = svccontractm[yy][1];
                o[o.length - 1].text=svccontractm[yy][2]+" ["+svccontractm[yy][1]+"] Units/Rate: "+svccontractm[yy][5]+"/"+cstrjis(svccontractm[yy][3])
            }
        }
        if (f.ProcedureCode.length==1 && f.Insurance.value!="" && f.PROVIDERSERVICE.value!="") {alert("Please note:  There are no services for this authorization for the selected provider"); f.ProcedureCode.value=""}
        o.value = oldprocm;
        return functionreturnvalue;
    }

    adminrate="";

    function findrate(fdt,fsvc,fprov,fsrc) {
// following if we have allowoverride funding source rates.... just return back the rate.
        if (includesvcn52=="YES") {
            for (xgvt=1; xgvt<=sc; xgvt++) {
               if (svcchk[xgvt][1]==fsvc && svcchk[xgvt][5]==fprov) {return svcchk[xgvt][4]}
            }
        }
// pass 1 is exact match paysourc, provider, etc.
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="" && fprov==procr[x][7] && fsrc==procr[x][6] && fsvc==procr[x][1]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }

// pass 2 is exact match provider, master paysource
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="" && fprov==procr[x][7] && procr[x][6]=="" && fsvc==procr[x][1]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }
// pass 3 is exact match paysourc, master provider
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="" && procr[x][7]=="" && fsrc==procr[x][6] && fsvc==procr[x][1]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }

// pass 4 is true master contract
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="" && procr[x][7]=="" && procr[x][6]=="" && fsvc==procr[x][1]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }
        adminrate="0";
        return "0";

    }

    function findratea() {
        return adminrate;
    }

    function findratem(fdt,fsvc,fprov,fsrc) {
// pass 1 is exact match paysourc, provider, etc.
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="M" && fprov==procr[x][7] && fsrc==procr[x][6]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }

// pass 2 is exact match provider, master paysource
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="M" && fprov==procr[x][7] && procr[x][6]=="") {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }
// pass 3 is exact match paysourc, master provider
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="M" && procr[x][7]=="" && fsrc==procr[x][6]) {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }

// pass 4 is true master contract
        for (var x = 1; x <= procrc; x++) {
            if (fdt>=procr[x][4] && fdt<=procr[x][5] && procr[x][8]=="M" && procr[x][7]=="" && procr[x][6]=="") {
               adminrate=procr[x][3];
               return procr[x][2];
            }
        }
        adminrate="0";
        return "0";

    }

    function findrateam() {
        return adminrate;
    }

    function getprocdesc(t) {
        for (xx=1; xx<=procc; xx++) {
           if (proc[xx][1]==t) {return proc[xx][2]}
        }
        return "";
    }

    function getprocunitdef(t) {
        for (xx=1; xx<=procc; xx++) {
           if (proc[xx][1]==t) {
                return proc[xx][4];
           }
        }
        return "";
    }

    function getprocunitdef2(t) {
        for (xx=1; xx<=procc; xx++) {
           if (proc[xx][1]==t) {
                unt=proc[xx][4];
                if (proc[xx][8]!="" && proc[xx][9]!="") {
                    unt=unt+", Minutes per Unit: "+proc[xx][8]+", Minimum "+proc[xx][9]+" minutes";
                }
                return unt;
           }
        }
        return "";
    }

    function checklimits() {
        functionreturnvalue = null;
         if (""+includesvcn14+"" == "PRINTFORMAT") {
            return functionreturnvalue;
         }
        //    Exit Function
        document.getElementById("historyspan").innerHTML = "";
        if (""+includesvcn8+"" != "YES") {
            return functionreturnvalue;
        }
        var f = document.forms[0];
        if (!datejis(f.ContactDate.value)) {
            return functionreturnvalue;
        }
        var auth = "N/A";
        if (f.Insurance.selectedIndex >= 0) {
            auth = f.Insurance[f.Insurance.selectedIndex].text;
        }

        var f1 = document.forms["pulldataform"];

        var extraprov="";
        if (f.PROVIDERSERVICE.value!="") {
              extraprov=" provider "+f.PROVIDERSERVICE[f.PROVIDERSERVICE.selectedIndex].text;
        }

        var sql = "SELECT ";

        sql = sql + "'Total amount of casenotes for authorization " + auth + "','DA',";
        sql = sql + "(SELECT SUM(CAST(INSURANCEBALANCE AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(INSURANCEBALANCE)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "') AS [RAW],";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 AUTHORIZATIONAMOUNT FROM JJINSURANCEDETAIL WHERE DOCSERNO='" + f.Insurance.value + "' AND DOCREVNO=' 0 ') AS AX3,";


        sql = sql + "'Total amount of casenotes for procedure " + f.ProcedureCode.value + extraprov + ", authorization " + auth + "','DT',";
        sql = sql + "(SELECT SUM(CAST(CLINICALEXTENSION AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(CLINICALEXTENSION)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND PROVIDERSERVICE='"+f.PROVIDERSERVICE.value+"' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDURECODE='" + f.ProcedureCode.value + "') AS AX4,";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 DOLLARS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='' OR JJINSURANCEDETAILSERVICE.PROVIDER='"+f.PROVIDERSERVICE.value+"') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureCode.value + "') as AX6,";

//$$ we are taking out mileage check for now...
//$$        sql = sql + "'Total amount of mileage for procedure " + f.ProcedureMileage.value + extraprov + ", authorization " + auth + "','MT',";
//$$        sql = sql + "(SELECT SUM(CAST(MILEAGEEXTENSION AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(MILEAGEEXTENSION)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDUREMILEAGE='" + f.ProcedureMileage.value + "') AS AX7,";
//$$        sql = sql + "0,";
//$$        sql = sql + "(SELECT TOP 1 DOLLARS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='' OR JJINSURANCEDETAILSERVICE.PROVIDER='"+f.PROVIDERSERVICE.value+"') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureMileage.value + "') as AX9,";

        sql = sql + "'Total units of casenotes for procedure " + f.ProcedureCode.value + extraprov + ", authorization " + auth + "','DU',";
        sql = sql + "(SELECT SUM(CAST(QtyToBill AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND PROVIDERSERVICE='"+f.PROVIDERSERVICE.value+"' AND ISNUMERIC(QtyToBill)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDURECODE='" + f.ProcedureCode.value + "') AS AX10,";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 UNITS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='' OR JJINSURANCEDETAILSERVICE.PROVIDER='"+f.PROVIDERSERVICE.value+"') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureCode.value + "') as AX12,";

//$$        sql = sql + "'Total actual miles for procedure " + f.ProcedureMileage.value + extraprov + ", authorization " + auth + "','MU',";
//$$        sql = sql + "(SELECT SUM(CAST(Mileage AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(Mileage)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDUREMILEAGE='" + f.ProcedureMileage.value + "') AS AX13,";
//$$        sql = sql + "0,";
//$$        sql = sql + "(SELECT TOP 1 UNITS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='' OR JJINSURANCEDETAILSERVICE.PROVIDER='"+f.PROVIDERSERVICE.value+"') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureMileage.value + "') as AX15,";

        sql = sql + "'Total amount billed for family for " + f.FUNDINGSOURCE.value + "','DA',";
        sql = sql + "(SELECT SUM(CAST(INSURANCEBALANCE AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER IN (" + clinclause + ") AND DOCREVNO=' 0 ' AND ISNUMERIC(INSURANCEBALANCE)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND FUNDINGSOURCE='" + f.FUNDINGSOURCE.value + "') AS AX16,";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 ANNUALFAMILYLIMIT FROM CUST WHERE [NAME]='" + f.FUNDINGSOURCE.value + "') AS AX18,";

        sql = sql + "'Total daily units billed for procedure " + f.ProcedureCode.value + "','DU',";
        sql = sql + "(SELECT SUM(CAST(QTYTOBILL AS FLOAT)) FROM CASENOTEDETAIL WHERE ProcedureCode='" + f.ProcedureCode.value + "' AND CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(QTYTOBILL)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND CONTACTDATE>='" + f.ContactDate.value + "' AND CONTACTDATE<='" + f.ContactDate.value + "') AS AX19,";
        sql = sql + "0,";
        sql = sql + "(SELECT DISTINCT TOP 1 DAILYQTYLIMIT FROM MEDICALDENTALBILLINGCODES WHERE CODE='" + f.ProcedureCode.value + "' And PrivateProvider='"+includesvcn35+"') AS AX20,";

        sql = sql + "'Total amount billed for " + region + " for the period containing this casenote date','DA',";
        sql = sql + "(SELECT SUM(CAST(INSURANCEBALANCE AS FLOAT)) FROM CASENOTEDETAIL LEFT JOIN CUST ON CASENOTEDETAIL.FUNDINGSOURCE=CUST.[NAME] LEFT JOIN DFCSLIMITBYREGION ON CUST.TYPE=DFCSLIMITBYREGION.REGION WHERE ISNUMERIC(INSURANCEBALANCE)=1 AND DFCSLIMITBYREGION.STARTINGDATE<=CASENOTEDETAIL.CONTACTDATE AND CASENOTEDETAIL.DOCSERNO<>'" + f.DOCSERNO.value + "' AND DFCSLIMITBYREGION.ENDINGDATE>=CASENOTEDETAIL.CONTACTDATE AND DFCSLIMITBYREGION.STARTINGDATE<='" + f.ContactDate.value + "' AND DFCSLIMITBYREGION.ENDINGDATE>='" + f.ContactDate.value + "' AND DFCSLIMITBYREGION.PROGRAM=CUST.CLASS AND DFCSLIMITBYREGION.REGION='" + region + "' AND DFCSLIMITBYREGION.DOCREVNO=' 0 ' AND DFCSLIMITBYREGION.PROGRAM='" + cclass + "') AS ax21,";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 MAXPROGRAM FROM DFCSLIMITBYREGION WHERE DFCSLIMITBYREGION.STARTINGDATE<='" + f.ContactDate.value + "' AND DFCSLIMITBYREGION.ENDINGDATE>='" + f.ContactDate.value + "' AND DFCSLIMITBYREGION.REGION='" + region + "' AND DFCSLIMITBYREGION.PROGRAM='" + cclass + "' AND DFCSLIMITBYREGION.DOCREVNO=' 0 ') AS AX23,";
// check units and dollars where no provider specified but a service is specified....
        sql = sql + "'Total amount of casenotes for procedure " + f.ProcedureCode.value + ", non-Generic provider, authorization " + auth + "','DT',";
        sql = sql + "(SELECT SUM(CAST(CLINICALEXTENSION AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(CLINICALEXTENSION)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDURECODE='" + f.ProcedureCode.value + "') AS AX4,";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 DOLLARS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureCode.value + "'),";
// check units
        sql = sql + "'Total units of casenotes for procedure " + f.ProcedureCode.value + ", non-Generic provider, authorization " + auth + "','DU',";
        sql = sql + "(SELECT SUM(CAST(QtyToBill AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(QtyToBill)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "' AND CASENOTEDETAIL.PROCEDURECODE='" + f.ProcedureCode.value + "'),";
        sql = sql + "0,";
        sql = sql + "(SELECT TOP 1 UNITS FROM JJINSURANCEDETAILSERVICE WHERE JJINSURANCEDETAILSERVICE.PROVIDER='' AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='" + f.ProcedureCode.value + "')";




// we now need to add in the check where provider is chosen, but no services...
        if (f.PROVIDERSERVICE.value!="") {
           sql = sql + ",'Total amount of casenotes for " + extraprov + " (unspecified services), authorization " + auth + "','DT',";
           sql = sql + "(SELECT SUM(CAST(CLINICALEXTENSION AS FLOAT)) FROM CASENOTEDETAIL WHERE CLIENTNUMBER='" + f.CLIENTNUMBER.value + "' AND DOCREVNO=' 0 ' AND ISNUMERIC(CLINICALEXTENSION)=1 AND DOCSERNO<>'" + f.DOCSERNO.value + "' AND INSURANCE='" + f.Insurance.value + "'),";
           sql = sql + "0,";
           sql = sql + "(SELECT TOP 1 DOLLARS FROM JJINSURANCEDETAILSERVICE WHERE (JJINSURANCEDETAILSERVICE.PROVIDER='"+f.PROVIDERSERVICE.value+"') AND JJINSURANCEDETAILSERVICE.DOCSERNO='" + f.Insurance.value + "' and JJINSURANCEDETAILSERVICE.PROCEDURECODE='')";
        }


        f1.SQL.value = sql;
        f1.POPULATEFUNCTION.value = "poplimits";
        f1.submit();
        return functionreturnvalue;
    }

    function cvtdbl(t) {
        functionreturnvalue = null;
        var functionreturnvalue = 0;
        if (numericjis(t)) {
            functionreturnvalue = cdbljis(t);
        }
        return functionreturnvalue;
    }

    function fixapostrophe(ggx) {
        functionreturnvalue = null;
        var gg = ggx;
        var startat = 1;
        while (instrjis(startat, gg, "'") != 0) {
            var tt = instrjis(startat, gg, "'");
            gg = leftjis(gg, tt) + midjis(gg, tt);
            startat = tt + 2;
        }
        var functionreturnvalue = gg;
        return functionreturnvalue;
    }


    function poplimits(numelementsper, totalelements, identifier, results) {
        functionreturnvalue = null;
        //For each block
        //1=title, 2=DA (dollar all), DT (clinician dollar) MT (mileage dollar) DU (clinician units), MU (mileage units)
        //3=casenotes, 4=invoice 5=limit
        maxunits = 999999;

        maxhourbill = 999999;

        maxmileage = 999999;

        maxtotalbill = 999999;

        maxmiles = 999999;


        var t = "";
        var f = document.forms[0];
        var y = 0;
        for (var yy = 1; yy <= numelementsper; yy = yy + 5) {

            var n1 = cvtdbl(results[1][yy + 2]) + cvtdbl(results[1][yy + 3]);
            var n2 = cvtdbl(results[1][yy + 4]);
            var d = results[1][yy];
            t = t + outputcheck(n1, n2, d);
            if (n2 != 0) {
                switch (results[1][yy + 1]) {
                    case "DA":
                        {
                            if (n2 - n1 < maxtotalbill) {
                                maxtotalbill = n2 - n1;
                            }
                        }
                        break
                    case "DT":
                        {
                            if (n2 - n1 < maxhourbill) {
                                maxhourbill = n2 - n1;
                            }
                        }
                        break
                    case "MT":
                        {
                            if (n2 - n1 < maxmileage) {
                                maxmileage = n2 - n1;
                            }
                        }
                        break
                    case "DU":
                        {
                            if (n2 - n1 < maxunits) {
                                maxunits = n2 - n1;
                            }
                        }
                        break
                    case "MU":
                        {
                            if (n2 - n1 < maxmiles) {
                                maxmiles = n2 - n1;
                            }
                        }
                        break
                }
            }
        }
        if (t == "") {
            t = "There are no billing limitations for this service/funding source";
        } else {
            t = "<table border=1 cellpadding=0 cellspacing=0><tr><td align=center>Limit description</td><td align=center>Amount to date not including this casenote</td><td align=center>Allowable limit</td></tr>" + t + "</table>";
        }
        document.getElementById("historyspan").innerHTML = t;
        if (firsttimeauto && includesvcn54!="") {
            submitit();
        }
        firsttimeauto=false;
        return functionreturnvalue;
    }

    function outputcheck(curamt, limitamt, desc) {
        functionreturnvalue = null;
        var camt = curamt;
        var lim = limitamt;
        var limchk = 9999999;
        if (numericjis(lim)) {
            if (cdbljis(lim) != 0) {
                limchk = cdbljis(lim);
            }
        }
        if (limchk == 9999999) {
            var functionreturnvalue = "";
            return functionreturnvalue;
        }
        if (!numericjis(camt)) {
            camt = 0;
        } else {
            camt = cdbljis(camt);
        }
        var t = "";
        var fnts = "";
        var fnte = "";
        if (camt >= limchk * .8 && limchk != 0) {
            fnts = "<font color=\"#ff0000\">";
            fnte = "</font>";
        }
        t = t + "<tr><td>";
        t = t + fnts + desc + fnte + "</td><td align=right>" + fnts + formatnumberjis(camt, 2) + fnte + "</td>";
        t = t + "<td align=right>";
        if (limitamt == "") {
            t = t + "(No limitations for this amount)";
        } else {
            t = t + fnts + formatnumberjis(limitamt, 2) + fnte;
        }
        t = t + "</td></tr>";
        functionreturnvalue = t;
        return functionreturnvalue;
    }

    function validatebilling() {
        functionreturnvalue = null;
        calctotal();
        var functionreturnvalue = "";

        var msg = "";
        //maxunits
        //maxhourbill
        //maxmileage
        //maxtotalbill
        //maxmiles
        // QtyToBill
        // _EXT1 
        // _EXT2
        // INSURANCEBALANCE


        var f = document.forms[0];
        var amt = cvtdbl(f.QtyToBill.value);
        if (amt != 0) {
            msg = msg + chkbill(amt, Math.round(maxunits * 100) / 100, "Quantity limit");
        }
        var g;
        var tt;
        maxmiles = 999999;
        if (f.ProcedureMileage.selectedIndex >= 0 && numericjis(f.Mileage.value)) {
            g = f.ProcedureMileage[f.ProcedureMileage.selectedIndex].text;
            tt = instrjis(g, "Units left: ");
            if (tt != 0) {
                g = midjis(g, tt + 12);
                tt = instrjis(g, ",");
                if (tt == 0) {
                    tt = instrjis(g, ")");
                }
                g = leftjis(g, tt - 1);
                maxmiles = cvtdbl(g);
            }
        }
        amt = cvtdbl(f.Mileage.value);
        if (amt != 0) {
            msg = msg + chkbill(amt, Math.round(maxmiles * 100) / 100, "Actual Mileage limit");
        }
        amt = cvtdbl(f.elements["_EXT1"].value);
        if (amt != 0) {
            msg = msg + chkbill(amt, Math.round(maxhourbill * 100) / 100, "Clinical limit");
        }
        amt = cvtdbl(f.elements["_EXT2"].value);
        if (amt != 0) {
            msg = msg + chkbill(amt, Math.round(maxmileage * 100) / 100, "Mileage dollar limit");
        }
        amt = cvtdbl(f.INSURANCEBALANCE.value);
        if (amt != 0) {
            msg = msg + chkbill(amt, Math.round(maxtotalbill * 100) / 100, "Total billing limit");
        }
        if (f._AUTOINVOICE.checked && f._SUPREJECT.checked) {
            msg=msg+"\nPlease note:  You cannot check the Billing/Adjust and the Reject checkboxes at the same time\n";
        }
        functionreturnvalue = msg;
        return functionreturnvalue;
    }

    function chkbill(a, m, msg) {
        functionreturnvalue = null;
        var functionreturnvalue = "";
        if (a <= m) {
            return functionreturnvalue;
        }
        if (m <= 0) {
            functionreturnvalue = "There is no more available to bill because of the " + msg;
            return functionreturnvalue;
        }
        msg = "For " + msg + ", there is only " + formatnumberjis(m, 2) + " available but this case note will put it over the limit.  It cannot be saved.";
        functionreturnvalue = msg;
        return functionreturnvalue;
    }

    function GetMileageTotal() {
        functionreturnvalue = null;
        var sql = "Select SUM(convert(decimal(12,1),TotalMiles)) AS SumTotalMiles From Mileage Where PARENTDOCSERNO='"+includesvcn27+"' AND DOCREVNO=' 0 '";
        sql = escape(sql);
        var fullhlink = "genfunc.exe?FULLFUNCTION^PULLDATA|JAVASCRIPT(MULTIARRAY)|IDENTIFIER(P)|ERROR(SUPPRESS)|SQL(" + sql + ")|SESSIONID(S"+includesvcn2+")|POPULATEFUNCTION(SetMileageTotal)|SUBMITTIME(" + rightjis(cstrjis(Date()), 5) + ")^";
      //don't perform if we are coming passed from the scheduler
        if (includesvcn57=="") {parent.fvalidate.location = fullhlink}
        return functionreturnvalue;
    }

    function SetMileageTotal(numelementsper, totalelements, identifier, results) {
        functionreturnvalue = null;
        if (totalelements > 0) {
            document.forms[0].Mileage.value = results[1][1];
            setratem();
        }
        return functionreturnvalue;
    }

    function datepicked(mo, d, y, h, mi) {
        functionreturnvalue = null;
        var f = document.forms[0];
        f.ContactDate.value = cstrjis(mo) + "/" + cstrjis(d) + "/" + cstrjis(y);
        setinsurance();
        return functionreturnvalue;
    }

    //_STYLESHEET


    var fldtime = "";
    var thefldspan = ""
    var timefieldname = "";

function setbillable() {
    var f=document.forms[0];
    var o=f.R1Billable;
    if (o[0].checked) {
       document.getElementById("autoinvoicespan").style.display="";
       // mimic a funding source select to refresh procedure codes.....
       setinsurance();
       setrate();
    } else {
       document.getElementById("autoinvoicespan").style.display="none";
       f.elements["_AUTOINVOICE"].checked=false;       
       setinsurance(); 
       setrate();
     // now load up procedure codes with progress note service and not billable.....
       if(includesvcn8 != "YES"){return functionreturnvalue}  //SJG
       o = f.ProcedureCode;

       oldval=o.value;
       o.length = 1;
       o[0].value = "";
       o[0].text = "(Please select)";
       for (var x = 1; x <= procc; x++) {
          if (proc[x][7]=="") {
              o.length=o.length+1;
              o[o.length-1].value=proc[x][1];
              o[o.length-1].text=proc[x][2]+" ["+proc[x][1]+"]";
          }
       }
       o.value=oldval;
    }
}
  
function setmenu() {
        functionreturnvalue=null;
        inmenu=-1;
        return functionreturnvalue;
}

function Unpopmenu() {
        functionreturnvalue=null;
        if (inmenu==0 ) {
              return functionreturnvalue;
        }
        document.getElementById("CONTACTTIMEspan").innerHTML="";
        document.getElementById("EndTimespan").innerHTML="";
        document.getElementById("NextHomeVisitTimespan").innerHTML="";
return functionreturnvalue;
}

// See note at the top of this script regarding "Generic" functions
function UnpopmenuGeneric(s1,s2,s3) {
        functionreturnvalue=null;
        if (inmenu==0 ) {
              return functionreturnvalue;
        }
        document.getElementById("CONTACTTIMEspan").innerHTML="";
        document.getElementById("EndTimespan").innerHTML="";
        document.getElementById("DestinationCONTACTTIMEspan").innerHTML="";
        document.getElementById("DestinationEndTimespan").innerHTML="";
        document.getElementById("NextDestinationCONTACTTIMEspan").innerHTML="";
        document.getElementById("NextDestinationEndTimespan").innerHTML="";
        document.getElementById("NextHomeVisitTimespan").innerHTML="";
return functionreturnvalue;
}

function settime() {
        functionreturnvalue=null;
        tm=document.forms[0].timeit.value;
        fld.value=tm;
        Unpopmenu();
        if (fld.name=="CONTACTTIME") {StartTimeblur()} 
        if (fld.name=="EndTime") {EndTimeblur()}
        if (fld.name=="NextHomeVisitTime") {NextHomeVisitTimeblur()}
        return functionreturnvalue;
}


function settimeGeneric(f1,f2,f3) {
        // This function could not be completely "genericized" like the others, since it has to call other specific functions, whose names must be hard-coded
        functionreturnvalue=null;
        tm=document.forms[0].timeit.value;
        fld.value=tm;
        UnpopmenuGeneric(f1,f2,f3);
        if (fld.name=="CONTACTTIME") {StartTimeblurGeneric('CONTACTTIME','EndTime','TotMinutes','_durationHours');setqtyTotal()} 
        if (fld.name=="EndTime") {EndTimeblurGeneric('CONTACTTIME','EndTime','TotMinutes','_durationHours');setqtyTotal()}
        if (fld.name=="DestinationCONTACTTIME") {StartTimeblurGeneric('DestinationCONTACTTIME','DestinationEndTime','DestinationTotMinutes','_DestinationdurationHours');setqtyTotal()} 
        if (fld.name=="DestinationEndTime") {EndTimeblurGeneric('DestinationCONTACTTIME','DestinationEndTime','DestinationTotMinutes','_DestinationdurationHours');setqtyTotal()}
        if (fld.name=="NextDestinationCONTACTTIME") {StartTimeblurGeneric('NextDestinationCONTACTTIME','NextDestinationEndTime','NextDestinationTotMinutes','_NextDestinationdurationHours');setqtyTotal()} 
        if (fld.name=="NextDestinationEndTime") {EndTimeblurGeneric('NextDestinationCONTACTTIME','NextDestinationEndTime','NextDestinationTotMinutes','_NextDestinationdurationHours');setqtyTotal()}
        if (fld.name=="NextHomeVisitTime") {NextHomeVisitTimeblur()}
        return functionreturnvalue;
}

function poptime(fldname) {
         functionreturnvalue=null;
         var obj=document.getElementById(fldname);
  fld=document.forms[0].elements[fldname];
  Unpopmenu();
  document.getElementById(fldname+"span").innerHTML="<div id=popmenudiv style=\"position:absolute; display:none; z-index:1000;\"></div>";
  var obj2=document.getElementById("popmenudiv");
  var t="<table border=0 cellspacing=0 cellpadding=0 onmouseleave=\"Unpopmenu()\" onmouseenter=\"setmenu()\">";
  inmenu=0;
  t=t+"<tr><td><select size=10 name=\"timeit\" onchange=\"settime()\">";
  t=t+"<option value=\"6:00 AM\">6:00 AM</option>";
  t=t+"<option value=\"6:15 AM\">6:15 AM</option>";
  t=t+"<option value=\"6:30 AM\">6:30 AM</option>";
  t=t+"<option value=\"6:45 AM\">6:45 AM</option>";
  t=t+"<option value=\"7:00 AM\">7:00 AM</option>";
  t=t+"<option value=\"7:15 AM\">7:15 AM</option>";
  t=t+"<option value=\"7:30 AM\">7:30 AM</option>";
  t=t+"<option value=\"7:45 AM\">7:45 AM</option>";
  t=t+"<option value=\"8:00 AM\">8:00 AM</option>";
  t=t+"<option value=\"8:15 AM\">8:15 AM</option>";
  t=t+"<option value=\"8:30 AM\">8:30 AM</option>";
  t=t+"<option value=\"8:45 AM\">8:45 AM</option>";
  t=t+"<option value=\"9:00 AM\">9:00 AM</option>";
  t=t+"<option value=\"9:15 AM\">9:15 AM</option>";
  t=t+"<option value=\"9:30 AM\">9:30 AM</option>";
  t=t+"<option value=\"9:45 AM\">9:45 AM</option>";
  t=t+"<option value=\"10:00 AM\">10:00 AM</option>";
  t=t+"<option value=\"10:15 AM\">10:15 AM</option>";
  t=t+"<option value=\"10:30 AM\">10:30 AM</option>";
  t=t+"<option value=\"10:45 AM\">10:45 AM</option>";
  t=t+"<option value=\"11:00 AM\">11:00 AM</option>";
  t=t+"<option value=\"11:15 AM\">11:15 AM</option>";
  t=t+"<option value=\"11:30 AM\">11:30 AM</option>";
  t=t+"<option value=\"11:45 AM\">11:45 AM</option>";
t=t+"<option value=\"12:00 PM\">12:00 PM</option>";
t=t+"<option value=\"12:15 PM\">12:15 PM</option>";
t=t+"<option value=\"12:30 PM\">12:30 PM</option>";
t=t+"<option value=\"12:45 PM\">12:45 PM</option>";
t=t+"<option value=\"1:00 PM\">1:00 PM</option>";
t=t+"<option value=\"1:15 PM\">1:15 PM</option>";
t=t+"<option value=\"1:30 PM\">1:30 PM</option>";
t=t+"<option value=\"1:45 PM\">1:45 PM</option>";
t=t+"<option value=\"2:00 PM\">2:00 PM</option>";
t=t+"<option value=\"2:15 PM\">2:15 PM</option>";
t=t+"<option value=\"2:30 PM\">2:30 PM</option>";
t=t+"<option value=\"2:45 PM\">2:45 PM</option>";
t=t+"<option value=\"3:00 PM\">3:00 PM</option>";
t=t+"<option value=\"3:15 PM\">3:15 PM</option>";
t=t+"<option value=\"3:30 PM\">3:30 PM</option>";
t=t+"<option value=\"3:45 PM\">3:45 PM</option>";
t=t+"<option value=\"4:00 PM\">4:00 PM</option>";
t=t+"<option value=\"4:15 PM\">4:15 PM</option>";
t=t+"<option value=\"4:30 PM\">4:30 PM</option>";
t=t+"<option value=\"4:45 PM\">4:45 PM</option>";
t=t+"<option value=\"5:00 PM\">5:00 PM</option>";
t=t+"<option value=\"5:15 PM\">5:15 PM</option>";
t=t+"<option value=\"5:30 PM\">5:30 PM</option>";
t=t+"<option value=\"5:45 PM\">5:45 PM</option>";
t=t+"<option value=\"6:00 PM\">6:00 PM</option>";
t=t+"<option value=\"6:15 PM\">6:15 PM</option>";
t=t+"<option value=\"6:30 PM\">6:30 PM</option>";
t=t+"<option value=\"6:45 PM\">6:45 PM</option>";
t=t+"<option value=\"7:00 PM\">7:00 PM</option>";
t=t+"<option value=\"7:15 PM\">7:15 PM</option>";
  t=t+"</select>";
  t=t+"</td></tr></table>";
  obj2.innerHTML=t;
  document.forms[0].timeit.value=document.forms[0].elements[fldname].value;
  obj2.style.display="";
  inmenu=-1;
  var pl=obj.offsetLeft;
  var pt=obj.offsetTop;
  while (!(obj.offsetParent==null || obj.offsetParent==undefined)) {
    var obj=obj.offsetParent;
    pl=pl+obj.offsetLeft;
    pt=pt+obj.offsetTop;
  }
  var pt2=0;
  var pl2=0;
  obj2.style.top=cstrjis(pt+pt2)+"px";
  obj2.style.left=cstrjis(pl+pl2)+"px";
}

// See note at the top of this script regarding "Generic" functions
function poptimeGeneric(fldname,f2,f3) {
  functionreturnvalue=null;
  var obj=document.getElementById(fldname);
  fld=document.forms[0].elements[fldname];
  Unpopmenu();
  document.getElementById(fldname+"span").innerHTML="<div id=popmenudiv style=\"position:absolute; display:none; z-index:1000;\"></div>";
  var obj2=document.getElementById("popmenudiv");
  var t="<table border=0 cellspacing=0 cellpadding=0 onmouseleave=\"UnpopmenuGeneric(" + fldname + "," + f2 + "," + f3 + ")\" onmouseenter=\"setmenu()\">";
  inmenu=0;
  t=t+"<tr><td><select size=10 name=\"timeit\" onchange=\"settimeGeneric(" + fldname + "," + f2 + "," + f3 + ")\">";
  t=t+"<option value=\"6:00 AM\">6:00 AM</option>";
  t=t+"<option value=\"6:15 AM\">6:15 AM</option>";
  t=t+"<option value=\"6:30 AM\">6:30 AM</option>";
  t=t+"<option value=\"6:45 AM\">6:45 AM</option>";
  t=t+"<option value=\"7:00 AM\">7:00 AM</option>";
  t=t+"<option value=\"7:15 AM\">7:15 AM</option>";
  t=t+"<option value=\"7:30 AM\">7:30 AM</option>";
  t=t+"<option value=\"7:45 AM\">7:45 AM</option>";
  t=t+"<option value=\"8:00 AM\">8:00 AM</option>";
  t=t+"<option value=\"8:15 AM\">8:15 AM</option>";
  t=t+"<option value=\"8:30 AM\">8:30 AM</option>";
  t=t+"<option value=\"8:45 AM\">8:45 AM</option>";
  t=t+"<option value=\"9:00 AM\">9:00 AM</option>";
  t=t+"<option value=\"9:15 AM\">9:15 AM</option>";
  t=t+"<option value=\"9:30 AM\">9:30 AM</option>";
  t=t+"<option value=\"9:45 AM\">9:45 AM</option>";
  t=t+"<option value=\"10:00 AM\">10:00 AM</option>";
  t=t+"<option value=\"10:15 AM\">10:15 AM</option>";
  t=t+"<option value=\"10:30 AM\">10:30 AM</option>";
  t=t+"<option value=\"10:45 AM\">10:45 AM</option>";
  t=t+"<option value=\"11:00 AM\">11:00 AM</option>";
  t=t+"<option value=\"11:15 AM\">11:15 AM</option>";
  t=t+"<option value=\"11:30 AM\">11:30 AM</option>";
  t=t+"<option value=\"11:45 AM\">11:45 AM</option>";
t=t+"<option value=\"12:00 PM\">12:00 PM</option>";
t=t+"<option value=\"12:15 PM\">12:15 PM</option>";
t=t+"<option value=\"12:30 PM\">12:30 PM</option>";
t=t+"<option value=\"12:45 PM\">12:45 PM</option>";
t=t+"<option value=\"1:00 PM\">1:00 PM</option>";
t=t+"<option value=\"1:15 PM\">1:15 PM</option>";
t=t+"<option value=\"1:30 PM\">1:30 PM</option>";
t=t+"<option value=\"1:45 PM\">1:45 PM</option>";
t=t+"<option value=\"2:00 PM\">2:00 PM</option>";
t=t+"<option value=\"2:15 PM\">2:15 PM</option>";
t=t+"<option value=\"2:30 PM\">2:30 PM</option>";
t=t+"<option value=\"2:45 PM\">2:45 PM</option>";
t=t+"<option value=\"3:00 PM\">3:00 PM</option>";
t=t+"<option value=\"3:15 PM\">3:15 PM</option>";
t=t+"<option value=\"3:30 PM\">3:30 PM</option>";
t=t+"<option value=\"3:45 PM\">3:45 PM</option>";
t=t+"<option value=\"4:00 PM\">4:00 PM</option>";
t=t+"<option value=\"4:15 PM\">4:15 PM</option>";
t=t+"<option value=\"4:30 PM\">4:30 PM</option>";
t=t+"<option value=\"4:45 PM\">4:45 PM</option>";
t=t+"<option value=\"5:00 PM\">5:00 PM</option>";
t=t+"<option value=\"5:15 PM\">5:15 PM</option>";
t=t+"<option value=\"5:30 PM\">5:30 PM</option>";
t=t+"<option value=\"5:45 PM\">5:45 PM</option>";
t=t+"<option value=\"6:00 PM\">6:00 PM</option>";
t=t+"<option value=\"6:15 PM\">6:15 PM</option>";
t=t+"<option value=\"6:30 PM\">6:30 PM</option>";
t=t+"<option value=\"6:45 PM\">6:45 PM</option>";
t=t+"<option value=\"7:00 PM\">7:00 PM</option>";
t=t+"<option value=\"7:15 PM\">7:15 PM</option>";
  t=t+"</select>";
  t=t+"</td></tr></table>";
         obj2.innerHTML=t;
         document.forms[0].timeit.value=document.forms[0].elements[fldname].value;
         obj2.style.display="";
         inmenu=-1;
         var pl=obj.offsetLeft;
         var pt=obj.offsetTop;
         while (!(obj.offsetParent==null || obj.offsetParent==undefined)) {
           var obj=obj.offsetParent;
           pl=pl+obj.offsetLeft;
           pt=pt+obj.offsetTop;
         }
         var pt2=0;
         var pl2=0;
         obj2.style.top=cstrjis(pt+pt2)+"px";
         obj2.style.left=cstrjis(pl+pl2)+"px";
}

// included script end
